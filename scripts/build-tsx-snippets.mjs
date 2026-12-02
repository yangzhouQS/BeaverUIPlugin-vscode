#!/usr/bin/env node
/**
 * TSX 代码片段生成器
 *
 * 读取 snippets/template.code-snippets（标记形态，Vue 模板语法），
 * 逐条转换为 Vue JSX（TSX）形态，写出 snippets/tsx.code-snippets
 * （package.json 中注册给 typescriptreact 语言 —— 仅 .tsx 文件生效，不误伤 .ts）。
 *
 * 转换规则（与组件库 TSX 约定一致，插槽对象写法同 @vitejs/plugin-vue-jsx）：
 *   :a="b"            → a={b}
 *   v-model="a"       → v-model={a}
 *   v-model:arg="a"   → v-model:arg={a}
 *   @query-change="h" → onQueryChange={h}
 *   <template #f="{ row }"> … </template>
 *                     → {{ f: ({ row }: any) => ( … ) }}
 *   v-for="i in list" → list.map((i) => ( … ))
 *
 * 插槽参数带 `: any` 标注：TSX 严格模式下无标注的解构参数会报隐式 any；
 * 因此本文件只注册给 typescriptreact，.jsx（纯 JS）不适用。
 *
 * 用法：node scripts/build-tsx-snippets.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const MARKUP = path.join(repoRoot, 'snippets', 'template.code-snippets');
const OUT = path.join(repoRoot, 'snippets', 'tsx.code-snippets');

// 借用 beaver-ui 仓库根 node_modules 的 @vue/compiler-dom（source.json 已声明兄弟仓库路径）
const sourceConfig = JSON.parse(fs.readFileSync(path.join(repoRoot, 'data', 'source.json'), 'utf-8'));
const beaverUiRoot = path.resolve(repoRoot, sourceConfig.componentTs, '..', '..', '..', '..');
const requireFromBeaverUi = createRequire(path.join(beaverUiRoot, 'package.json'));
const { parse } = requireFromBeaverUi('@vue/compiler-dom');
// TSX 语法校验用 TypeScript（同样来自 beaver-ui 仓库）
const ts = requireFromBeaverUi('typescript');

const MAX_WIDTH = 80;
const INDENT = '  ';
const VOID_TAGS = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
    'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

/** VSCode 片段占位符 → 合法标识符（TS 编译器不认识 ${1:…} 语法，校验前净化） */
const sanitizeForTs = (code) =>
    code
        .replace(/\$\{(\d+):([^}]*)\}/g, (_m, n, ph) => {
            const ident = ph.replace(/[^A-Za-z0-9_$]/g, '').replace(/^(\d)/, 'v$1') || `vs${n}`;
            return `vs${n}_${ident}`;
        })
        .replace(/\$\{(\d+)\|([^}]*)\}/g, (_m, n) => `vsChoice${n}`)
        .replace(/\$(\d+)/g, (_m, n) => `vsStop${n}`);

/** VSCode 片段占位符 → 合法标识符（TS 编译器不认识 ${1:…} 语法，校验前净化） */
const displayWidth = (s) => [...s].reduce((w, ch) => w + (/[\u1100-\u115f\u2e80-\ua4cf\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]/.test(ch) ? 2 : 1), 0);
const collapseWs = (s) => s.replace(/[\t\r\n\f ]+/g, ' ');
const unquote = (s) => s.replace(/^(['"])([\s\S]*)\1$/, '$2');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const pad = (n) => INDENT.repeat(n);
const isWsOnly = (n) => n.kind === 'text' && !n.value.trim();

/** 事件名 → JSX 处理器属性名：query-change → onQueryChange */
const handlerName = (evt) => 'on' + evt.split('-').map(cap).join('');

// 处理器表达式：函数引用 / 箭头函数原样；调用表达式 `() => handleEdit(row)`；其余（赋值等）包箭头加括号
const handlerExpr = (expr) => {
    const e = expr.trim();
    if (/^[A-Za-z_$][\w$]*$/.test(e) || /=>/.test(e)) return e;
    if (/^[\w$.]+\([\s\S]*\)$/.test(e)) return `() => ${e}`;
    return `() => (${e})`;
};

/** 插槽参数补类型标注：`{ row }` → `{ row }: any`（已带标注的原样保留） */
const typedParams = (params) => {
    const p = params.trim();
    return p && !p.includes(':') ? `${p}: any` : p;
};

/** v-for 表达式 → { params, list } */
function parseFor(expr) {
    const m = expr.trim().match(/^(?:\(([^)]*)\)|([A-Za-z_$][\w$]*))\s+(?:in|of)\s+([\s\S]+)$/);
    if (!m) throw new Error(`无法解析 v-for="${expr}"`);
    return { params: (m[1] ?? m[2]).trim(), list: m[3].trim() };
}

// ============ 解析：Vue 模板语法 → 中间结构 ============
function toNode(n, src) {
    if (n.type === 1) {
        return {
            kind: 'element',
            tag: n.tag,
            props: n.props.map((p) => toProp(p, src)),
            children: n.children.map((c) => toNode(c, src)),
        };
    }
    if (n.type === 2) return { kind: 'text', value: n.loc.source };
    if (n.type === 5) return { kind: 'interp', value: n.content.content.trim() };
    throw new Error(`模板中有不支持的节点（类型 ${n.type}），请移除`);
}

function toProp(p, src) {
    const srcOffset = p.loc.start.offset;
    if (p.type === 6) {
        return { kind: 'static', name: p.name, value: p.value ? unquote(p.value.loc.source) : null, raw: p.loc.source, srcOffset };
    }
    const base = {
        arg: p.arg ? p.arg.loc.source : undefined,
        value: p.exp ? unquote(p.exp.loc.source) : undefined,
        raw: p.loc.source,
        srcOffset,
    };
    switch (p.name) {
        case 'bind': return { kind: 'bind', modifiers: p.modifiers ?? [], ...base };
        case 'model': return { kind: 'model', modifiers: p.modifiers ?? [], ...base };
        case 'on': return { kind: 'on', modifiers: p.modifiers ?? [], ...base };
        case 'for': return { kind: 'for', ...base };
        case 'slot': return { kind: 'slot', ...base };
        default: return { kind: 'raw', raw: p.loc.source };
    }
}

// ============ 属性 → TSX 文本 ============
/** 多行属性值：续行按「相对属性行」的源码缩进重排 */
function attrLines(p, text, attrIndent, src) {
    if (!text.includes('\n')) return [attrIndent + text];
    const lineStart = src.lastIndexOf('\n', Math.max(0, p.srcOffset - 1)) + 1;
    const base = (src.slice(lineStart, p.srcOffset).match(/^[ \t]*/) ?? [''])[0].length;
    return text.split('\n').map((line, i) => {
        if (i === 0) return attrIndent + line;
        const ws = (line.match(/^[ \t]*/) ?? [''])[0].length;
        return attrIndent + ' '.repeat(Math.max(0, ws - base)) + line.trim();
    });
}

function tsxAttr(p) {
    switch (p.kind) {
        case 'static':
            if (p.name === 'ref' && p.value !== null) return `ref={${p.value}}`;
            return p.value === null ? p.name : `${p.name}="${p.value}"`;
        case 'bind':
            if (p.modifiers.length) throw new Error(`TSX 形态不支持 bind 修饰符：${p.raw}`);
            if (p.arg.startsWith('[')) throw new Error(`TSX 形态不支持动态参数：${p.raw}`);
            return `${p.arg}={${p.value}}`;
        case 'model':
            if (p.modifiers.length) throw new Error(`TSX 形态不支持 v-model 修饰符：${p.raw}`);
            return `${p.name}={${p.value}}`; // v-model / v-model:arg 均支持
        case 'on': {
            if (p.modifiers.length) throw new Error(`TSX 形态不支持事件修饰符：${p.raw}`);
            const handler = handlerExpr(p.value);
            return `${handlerName(p.arg)}={${handler}}`;
        }
        default:
            throw new Error(`TSX 形态不支持指令 ${p.raw}（v-if 请用三元、其他指令请手写）`);
    }
}

const attrsOf = (el) =>
    el.props
        .filter((p) => p.kind !== 'slot' && p.kind !== 'end')
        .map((p) => ({ p, text: tsxAttr(p) }));

// ============ 打印（TSX） ============
const childText = (c) => collapseWs(c.value);

/** 连续的文本 / 插值拼成一段（首尾空白裁掉） */
function joinInline(nodes) {
    return nodes
        .map((c, i) => {
            let t = c.kind === 'text' ? childText(c) : `{${c.value}}`;
            if (i === 0) t = t.trimStart();
            if (i === nodes.length - 1) t = t.trimEnd();
            return t;
        })
        .join('');
}

const isSelfClosable = (tag) => VOID_TAGS.has(tag) || tag.includes('-') || /^[A-Z]/.test(tag);

const isSlotTemplate = (n) => n.kind === 'element' && n.tag === 'template' && n.props.some((p) => p.kind === 'slot');

/** 元素能否压成一行：子节点只有文本 / 插值，且起始标签可单行。返回单行文本或 null */
function inlineElementText(el) {
    if (!el.children.every((c) => c.kind === 'text' || c.kind === 'interp')) return null;
    const attrs = attrsOf(el);
    if (attrs.some((a) => a.text.includes('\n'))) return null;
    const inner = joinInline(el.children);
    if (!inner.trim()) return null;
    const hasEnd = el.props.some((p) => p.kind === 'end');
    return `<${el.tag}${attrs.map((a) => ' ' + a.text).join('')}${hasEnd ? '$END$' : ''}>${inner}</${el.tag}>`;
}

function renderOpen(el, indent, src) {
    const attrs = attrsOf(el);
    const selfClose = el.children.length === 0 && isSelfClosable(el.tag);
    const single = `<${el.tag}${attrs.map((a) => ' ' + a.text.split('\n')[0]).join('')}${selfClose ? ' />' : '>'}`;
    if (!attrs.some((a) => a.text.includes('\n')) && displayWidth(pad(indent) + single) <= MAX_WIDTH) {
        return [pad(indent) + single];
    }
    const lines = [pad(indent) + `<${el.tag}`];
    for (const { p, text } of attrs) lines.push(...attrLines(p, text, pad(indent + 1), src));
    lines.push(pad(indent) + (selfClose ? '/>' : '>'));
    return lines;
}

function renderChildren(nodes, indent, src) {
    const lines = [];
    let buf = [];
    const flush = () => {
        if (!buf.length) return;
        const s = joinInline(buf).trim();
        if (s) lines.push(pad(indent) + s);
        buf = [];
    };
    for (const c of nodes) {
        if (c.kind === 'text' || c.kind === 'interp') buf.push(c);
        else {
            flush();
            lines.push(...renderElement(c, indent, src));
        }
    }
    flush();
    return lines;
}

/** TSX 插槽条目：`name: (params) => 内容` */
function renderTsxSlot(name, slot, indent, src) {
    const key = /^[A-Za-z_$][\w$]*$/.test(name) ? name : JSON.stringify(name);
    const params = slot.value ? typedParams(slot.value) : '';
    const head = `${pad(indent)}${key}: ${params ? `(${params})` : '()'} => `;
    const body = slot.children.filter((c) => !isWsOnly(c));
    const fits = (text) => displayWidth(head + text + ',') <= MAX_WIDTH;
    // 纯文本内容 → 字符串字面量
    if (body.length && body.every((c) => c.kind === 'text')) {
        const text = joinInline(body)
            .trim()
            .replace(/\\/g, '\\\\')
            .replace(/'/g, "\\'");
        const literal = `'${text}'`;
        if (fits(literal)) return [head + literal + ','];
    }
    // 单个子元素 → 尽量单行，否则括号包裹
    if (body.length === 1 && body[0].kind === 'element' && !body[0].props.some((p) => p.kind === 'for')) {
        const text = inlineElementText(body[0]);
        if (text && fits(text)) return [head + text + ','];
        return [head + '(', ...renderElement(body[0], indent + 1, src), `${pad(indent)}),`];
    }
    // 其余（多个节点 / 文本与表达式混排 / 含 v-for）：相邻 JSX 节点只能作为父节点的子节点，
    // 在括号里直接并排不合法，必须用片段包裹
    return [
        head + '(',
        pad(indent + 1) + '<>',
        ...renderChildren(slot.children, indent + 2, src),
        pad(indent + 1) + '</>',
        `${pad(indent)}),`,
    ];
}

function renderElement(el, indent, src) {
    if (el.tag === 'template') throw new Error('<template> 只能作为组件插槽（#插槽名）使用');
    if (el.props.some((p) => p.kind === 'slot')) {
        // v-slot 直接写在组件标签上：children 视为 default 插槽内容（带作用域参数）
        const p = el.props.find((x) => x.kind === 'slot');
        return renderElement(
            { ...el, props: el.props.filter((x) => x !== p), children: [{ kind: 'slotEntry', name: p.arg || 'default', params: p.value ?? '', children: el.children }] },
            indent,
            src,
        );
    }

    // TSX：v-for → list.map((item) => (…))
    const forProp = el.props.find((p) => p.kind === 'for');
    const target = forProp ? { ...el, props: el.props.filter((p) => p !== forProp) } : el;
    const one = inlineElementText(target);
    if (forProp) {
        const { params, list } = parseFor(forProp.value);
        const inner =
            one && displayWidth(pad(indent + 1) + one) <= MAX_WIDTH
                ? [pad(indent + 1) + one]
                : renderElement(target, indent + 1, src);
        return [pad(indent) + `{${list}.map((${params}) => (`, ...inner, `${pad(indent)}))}`];
    }
    if (one && displayWidth(pad(indent) + one) <= MAX_WIDTH) return [pad(indent) + one];

    const slots = new Map();
    const rest = [];
    for (const c of el.children) {
        if (c.kind === 'slotEntry') {
            slots.set(c.name, { value: c.params, children: c.children });
            continue;
        }
        if (isSlotTemplate(c)) {
            const p = c.props.find((x) => x.kind === 'slot');
            const name = p.arg || 'default';
            if (slots.has(name)) throw new Error(`插槽 #${name} 重复`);
            slots.set(name, { value: p.value, children: c.children });
            continue;
        }
        rest.push(c);
    }

    const lines = renderOpen(el, indent, src);
    if (slots.size) {
        lines.push(pad(indent + 1) + '{{');
        const entries = [];
        if (rest.some((c) => !isWsOnly(c))) entries.push(['default', { params: '', children: rest }]);
        for (const [name, slot] of slots) entries.push([name, slot]);
        for (const [name, slot] of entries) lines.push(...renderTsxSlot(name, slot, indent + 2, src));
        lines.push(pad(indent + 1) + '}}');
    } else {
        if (rest.length) lines.push(...renderChildren(rest, indent + 1, src));
        for (const [name, slot] of slots) {
            lines.push(pad(indent + 1) + `<template #${name}${slot.value ? `="${slot.value}"` : ''}>`);
            lines.push(...renderChildren(slot.children, indent + 2, src));
            lines.push(pad(indent + 1) + '</template>');
        }
    }
    lines.push(pad(indent) + `</${el.tag}>`);
    return lines;
}

const render = (nodes, src) =>
    nodes.map((n) => (n.kind === 'element' ? renderElement(n, 0, src) : [joinInline([n]).trim()])).flat().join('\n');

// ============ 主流程 ============
/** TSX 语法校验前净化：把 VSCode 占位符替换为合法标识符 */
const markupRaw = fs.readFileSync(MARKUP, 'utf-8');
const jsonc = markupRaw.replace(/\n?[ \t]*\/\*\*[\s\S]*?\*\//g, '').replace(/,(\s*[}\]])/g, '$1');
const sourceSnippets = JSON.parse(jsonc);

const out = {};
const problems = [];
for (const [name, snip] of Object.entries(sourceSnippets)) {
    const body = snip.body.join('\n');
    try {
        const nodes = parse(body.trim()).children.map((n) => toNode(n, body.trim()));
        const tsx = render(nodes, body.trim());
        // 语法校验：先净化 VSCode 占位符再交给 TypeScript（TSX）
        const sanitized = sanitizeForTs(tsx);
        const checked = ts.transpileModule(`const __snippet = () => (\n${sanitized}\n);\n`, {
            fileName: 'snippet.tsx',
            reportDiagnostics: true,
            compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ESNext },
        });
        const diags = (checked.diagnostics ?? []).map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'));
        if (diags.length) throw new Error(`TSX 语法错误：${diags.join('; ')}`);
        out[`${name}（TSX）`] = {
            prefix: snip.prefix,
            body: tsx.split('\n'),
            description: `${snip.description ?? name} · TSX`,
        };
    } catch (e) {
        problems.push(`${name}: ${e.message}`);
    }
}
if (problems.length) {
    console.error(`转换失败 ${problems.length} 条：\n${problems.map((p) => `  - ${p}`).join('\n')}`);
    process.exit(1);
}

// 写出：沿用源文件的分组注释结构
const groups = [];
let current = null;
for (const line of markupRaw.split('\n')) {
    const gm = line.match(/^\s*\/\*\*\s*$/);
    if (gm) { current = []; groups.push({ title: null, names: current }); continue; }
    const tm = line.match(/^\s*\*\s+(.+?)\s*$/);
    if (tm && current && current.length === 0) { groups[groups.length - 1].title = tm[1]; continue; }
    const em = line.match(/^\s*\*\/\s*$/);
    if (em && current) { current = null; continue; }
    const sm = line.match(/^\s*"((?:[^"\\]|\\.)*)":\s*\{/);
    if (sm && current) current.push(sm[1]);
}

let outText = '{\n';
for (const group of groups) {
    if (!group.names.length) continue;
    outText += `    /**\n     * ${group.title ?? '其他'}\n     */\n`;
    for (const name of group.names) {
        const snip = out[name];
        outText += `    ${JSON.stringify(name)}: {\n`;
        outText += `        "prefix": ${JSON.stringify(snip.prefix)},\n`;
        outText += `        "body": [\n${snip.body.map((l) => `            ${JSON.stringify(l)}`).join(',\n')}\n        ],\n`;
        outText += `        "description": ${JSON.stringify((snip.description ?? name) + ' · TSX')}\n`;
        outText += '    },\n';
    }
    outText += '\n';
}
outText = outText.replace(/,(\n\n)$/, '$1') + '}\n';
fs.writeFileSync(OUT, outText, 'utf-8');
console.log(`TSX snippets: ${Object.keys(out).length} 条 → ${path.relative(repoRoot, OUT)}`);
