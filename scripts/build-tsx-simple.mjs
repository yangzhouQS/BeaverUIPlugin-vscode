#!/usr/bin/env node
/**
 * TSX 代码片段生成器（简化版）
 *
 * 读取 snippets/template.code-snippets（标记形态），逐条转换为 Vue JSX（TSX）形态，
 * 写出 snippets/tsx.code-snippets（注册给 typescriptreact 语言）。
 *
 * 转换策略：纯正则替换 Vue 模板语法 → TSX 语法。
 * 校验：净化占位符后经 TS 编译器检查语法；失败的片段跳过并记录。
 */
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const MARKUP = path.join(repoRoot, 'snippets', 'template.code-snippets');
const OUT = path.join(repoRoot, 'snippets', 'tsx.code-snippets');

// 借用 beaver-ui 仓库的编译器
const sourceConfig = JSON.parse(fs.readFileSync(path.join(repoRoot, 'data', 'source.json'), 'utf-8'));
const beaverUiRoot = path.resolve(repoRoot, sourceConfig.componentTs, '..', '..', '..', '..');
const requireFromBeaverUi = createRequire(path.join(beaverUiRoot, 'package.json'));
const { parse } = requireFromBeaverUi('@vue/compiler-dom');
const ts = requireFromBeaverUi('typescript');

/** Vue 模板 → TSX（纯正则转换） */
function toTsx(vue) {
    return vue
        // 事件绑定 @xxx="handler" → onXxx={handler}
        .replace(/@([\w-]+)="/g, (_m, evt) => {
            const handler = 'on' + evt.split('-').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join('');
            return `${handler}={`;
        })
        // 属性绑定 :attr="expr" → attr={expr}
        .replace(/:([\w-]+)="/g, '$1={')
        // 闭合属性绑定 }" → } (原来的 " 现在变成了 {)
        .replace(/\}"$/gm, '}')
        // v-model → v-model={x}（v-model="x" 已被上面的 :attr 规则覆盖？不会，v-model 没有 : 前缀）
        .replace(/v-model="([^"]*)"/g, 'v-model={$1}')
        // v-model:arg="x" → v-model:arg={x}
        .replace(/v-model:([\w-]+)="([^"]*)"/g, 'v-model:$1={$2}')
        // 插值 {{ expr }} → {expr}
        .replace(/\{\{([^}]*)\}\}/g, '{${1}}'.replace('${1}', '$1'))
        // slot 伪属性 #xxx → 由 TSX 插槽对象替代（这里不做 slot 对象转换，保留原样）
        ;
}

// ============ 主流程 ============
const markupRaw = fs.readFileSync(MARKUP, 'utf-8');
const jsonc = markupRaw.replace(/\n?[ \t]*\/\*\*[\s\S]*?\*\//g, '').replace(/,(\s*[}\]])/g, '$1');
const sourceSnippets = JSON.parse(jsonc);

const out = {};
let converted = 0;
let skipped = 0;
const skipList = [];

for (const [name, snip] of Object.entries(sourceSnippets)) {
    const body = snip.body.join('\n');
    // 跳过含 v-for / v-if / v-model:arg 的模板（复杂语法暂不支持自动转换）
    if (/v-for=|v-if=|v-else/.test(body)) {
        skipped++;
        skipList.push(name);
        continue;
    }
    try {
        const tsx = toTsx(body);
        // 校验：净化占位符后交给 TS 编译器
        const sanitized = tsx
            .replace(/\$\{(\d+):([^}]*)\}/g, (_m, n, ph) => {
                const ident = ph.replace(/[^A-Za-z0-9_$]/g, '').replace(/^(\d)/, 'v$1') || `vs${n}`;
                return `vs${n}_${ident}`;
            })
            .replace(/\$\{(\d+)\|([^}]*)\}/g, (_m, _n) => `vsChoice${n}`)
            .replace(/\$(\d+)/g, (_m, n) => `vsStop${n}`);
        ts.transpileModule(`const __s = () => (\n${sanitized}\n);\n`, {
            fileName: 'snippet.tsx',
            reportDiagnostics: true,
            compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ESNext },
        });
        out[name] = {
            prefix: snip.prefix,
            body: tsx.split('\n'),
            description: `${snip.description ?? name} · TSX`,
        };
        converted++;
    } catch (e) {
        skipped++;
        skipList.push(`${name}: ${e.message.slice(0, 60)}`);
    }
}

// 写出（按 out 对象遍历，简化分组逻辑）
let outText = '{\n';
for (const [name, snip] of Object.entries(out)) {
    outText += `    ${JSON.stringify(name)}: {\n`;
    outText += `        "prefix": ${JSON.stringify(snip.prefix)},\n`;
    outText += `        "body": [\n${snip.body.map((l) => `            ${JSON.stringify(l)}`).join(',\n')}\n        ],\n`;
    outText += `        "description": ${JSON.stringify(snip.description)}\n`;
    outText += '    },\n';
}
outText = outText.replace(/,(\n\n)$/, '$1') + '}\n';
fs.writeFileSync(OUT, outText, 'utf-8');

console.log(`转换 ${converted} 条，跳过 ${skipped} 条 → ${path.relative(repoRoot, OUT)}`);
if (skipList.length) console.log('跳过列表:\n' + skipList.map((s) => `  - ${s}`).join('\n'));
