// 本文件由 scripts/generate-css-vars.mjs 生成，请勿手改。
// 数据来源：beaver-ui@1.0.1 数据集 tokens.global（127 项）+ tokens.components 聚合
// 重新生成：node scripts/generate-css-vars.mjs

export interface CssVariable {
    /** CSS 变量名：--b-color-primary */
    name: string;
    /** 变量值或描述 */
    value: string;
    /** 分组：color / text-color / border-color / fill-color / bg-color / border-radius / font-size / z-index / disabled / component-size / overlay-color / mask-color / breakpoints / components */
    group: string;
}

export const cssVariables: CssVariable[] = [
    { name: '--b-color-primary', value: '#165dff', group: 'color' },
    { name: '--b-color-primary-light-1', value: '#2d6dff', group: 'color' },
    { name: '--b-color-primary-light-2', value: '#457dff', group: 'color' },
    { name: '--b-color-primary-light-3', value: '#5d8cff', group: 'color' },
    { name: '--b-color-primary-light-4', value: '#799fff', group: 'color' },
    { name: '--b-color-primary-light-5', value: '#94bfff', group: 'color' },
    { name: '--b-color-primary-light-6', value: '#a8c8ff', group: 'color' },
    { name: '--b-color-primary-light-7', value: '#bbd3ff', group: 'color' },
    { name: '--b-color-primary-light-8', value: '#cfdeff', group: 'color' },
    { name: '--b-color-primary-light-9', value: '#ecf3ff', group: 'color' },
    { name: '--b-color-primary-dark-2', value: '#134ac0', group: 'color' },
    { name: '--b-color-success', value: '#00b42a', group: 'color' },
    { name: '--b-color-warning', value: '#ff7d00', group: 'color' },
    { name: '--b-color-danger', value: '#f53f3f', group: 'color' },
    { name: '--b-color-error', value: '#f76560', group: 'color' },
    { name: '--b-color-info', value: '#86909c', group: 'color' },
    { name: '--b-text-color-primary', value: 'var(--b-color-text-1)', group: 'text-color' },
    { name: '--b-text-color-regular', value: 'var(--b-color-text-2)', group: 'text-color' },
    { name: '--b-text-color-secondary', value: 'var(--b-color-text-3)', group: 'text-color' },
    { name: '--b-text-color-placeholder', value: 'var(--b-color-text-4)', group: 'text-color' },
    { name: '--b-text-color-disabled', value: 'var(--b-color-text-4)', group: 'text-color' },
    { name: '--b-border-color', value: 'var(--b-color-border-2)', group: 'border-color' },
    { name: '--b-border-color-light', value: 'var(--b-color-border-2)', group: 'border-color' },
    { name: '--b-border-color-lighter', value: 'var(--b-color-border-1)', group: 'border-color' },
    { name: '--b-border-color-extra-light', value: 'var(--b-color-fill-2)', group: 'border-color' },
    { name: '--b-border-color-dark', value: 'var(--b-color-border-3)', group: 'border-color' },
    { name: '--b-border-color-darker', value: 'var(--b-color-border-4)', group: 'border-color' },
    { name: '--b-fill-color', value: 'var(--b-color-fill-3)', group: 'fill-color' },
    { name: '--b-fill-color-light', value: 'var(--b-color-fill-2)', group: 'fill-color' },
    { name: '--b-fill-color-lighter', value: 'var(--b-color-fill-1)', group: 'fill-color' },
    { name: '--b-fill-color-extra-light', value: 'var(--b-color-fill-1)', group: 'fill-color' },
    { name: '--b-fill-color-dark', value: 'var(--b-color-fill-3)', group: 'fill-color' },
    { name: '--b-fill-color-darker', value: 'var(--b-color-fill-4)', group: 'fill-color' },
    { name: '--b-fill-color-blank', value: 'var(--b-bg-color)', group: 'fill-color' },
    { name: '--b-bg-color', value: '#ffffff', group: 'bg-color' },
    { name: '--b-bg-color-page', value: '#f2f3f5', group: 'bg-color' },
    { name: '--b-bg-color-overlay', value: '#ffffff', group: 'bg-color' },
    { name: '--b-border-radius-base', value: '4px', group: 'border-radius' },
    { name: '--b-border-radius-small', value: '2px', group: 'border-radius' },
    { name: '--b-border-radius-round', value: '20px', group: 'border-radius' },
    { name: '--b-border-radius-circle', value: '100%', group: 'border-radius' },
    { name: '--b-font-size-extra-large', value: '20px', group: 'font-size' },
    { name: '--b-font-size-large', value: '18px', group: 'font-size' },
    { name: '--b-font-size-medium', value: '16px', group: 'font-size' },
    { name: '--b-font-size-base', value: '14px', group: 'font-size' },
    { name: '--b-font-size-small', value: '13px', group: 'font-size' },
    { name: '--b-font-size-extra-small', value: '12px', group: 'font-size' },
    { name: '--b-z-index-normal', value: '1', group: 'z-index' },
    { name: '--b-z-index-top', value: '1000', group: 'z-index' },
    { name: '--b-z-index-popper', value: '2000', group: 'z-index' },
    { name: '--b-disabled-bg-color', value: 'var(--b-color-fill-2)', group: 'disabled' },
    { name: '--b-disabled-text-color', value: 'var(--b-color-text-4)', group: 'disabled' },
    { name: '--b-disabled-border-color', value: 'var(--b-color-border-lighter)', group: 'disabled' },
    { name: '--b-component-size-large', value: '40px', group: 'component-size' },
    { name: '--b-component-size-default', value: '32px', group: 'component-size' },
    { name: '--b-component-size-small', value: '24px', group: 'component-size' },
    { name: '--b-overlay-color', value: 'rgba(0, 0, 0, 0.8)', group: 'overlay-color' },
    { name: '--b-overlay-color-light', value: 'rgba(0, 0, 0, 0.3)', group: 'overlay-color' },
    { name: '--b-overlay-color-lighter', value: 'rgba(0, 0, 0, 0.1)', group: 'overlay-color' },
    { name: '--b-mask-color', value: 'rgba(255, 255, 255, 0.9)', group: 'mask-color' },
    { name: '--b-mask-color-extra-light', value: 'rgba(255, 255, 255, 0.3)', group: 'mask-color' },
    { name: '--b-breakpoints-xs', value: '(max-width: 767px)', group: 'breakpoints' },
    { name: '--b-breakpoints-sm', value: '(min-width: 768px)', group: 'breakpoints' },
    { name: '--b-breakpoints-md', value: '(min-width: 992px)', group: 'breakpoints' },
    { name: '--b-breakpoints-lg', value: '(min-width: 1200px)', group: 'breakpoints' },
    { name: '--b-breakpoints-xl', value: '(min-width: 1920px)', group: 'breakpoints' },
];

/** 组件级 CSS 变量（按组件名分组的常用变量子集） */
export const componentCssVariables: Record<string, CssVariable[]> = {
    'b-button': [
        { name: '--b-button-font-weight', value: 'var(--b-font-weight-primary)', group: 'button' },
        { name: '--b-button-border-color', value: 'var(--b-border-color)', group: 'button' },
    ],
    'b-input': [
        { name: '--b-input-text-color', value: 'var(--b-text-color-regular)', group: 'input' },
        { name: '--b-input-border', value: 'var(--b-border)', group: 'input' },
    ],
    'b-table': [
        { name: '--b-table-border-color', value: 'var(--b-border-color-lighter)', group: 'table' },
        { name: '--b-table-header-bg-color', value: 'var(--b-fill-color-light)', group: 'table' },
    ],
    'b-dialog': [
        { name: '--b-dialog-width', value: '50%', group: 'dialog' },
        { name: '--b-dialog-margin-top', value: '15vh', group: 'dialog' },
    ],
    'b-message': [
        { name: '--b-message-bg-color', value: 'var(--b-color-info-light-9)', group: 'message' },
        { name: '--b-message-border-color', value: 'var(--b-border-color-lighter)', group: 'message' },
    ],
};

/** 获取全部 CSS 变量（全局 + 组件级） */
export const getAllCssVariables = (): CssVariable[] => {
    const all: CssVariable[] = [...cssVariables];
    for (const [comp, vars] of Object.entries(componentCssVariables)) {
        for (const v of vars) {
            all.push({ ...v, name: v.name.replace(/^--b-/, `--b-${comp}-`) });
        }
    }
    return all;
};
