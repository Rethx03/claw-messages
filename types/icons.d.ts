/**
 * 图标：14×14 网格、1.3 描边、圆角端点，全部内联 SVG。
 * 宿主可以用 createStream 的 icons 选项覆盖或新增。
 */
/** @type {Record<string, string>} */
export declare const ICONS: Record<string, string>;
/** 展开/收起箭头。 */
export declare const CHEVRON = "<svg width=\"10\" height=\"10\" viewBox=\"0 0 12 12\" aria-hidden=\"true\"><path d=\"M3.25 4.75 6 7.5l2.75-2.75\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>";
/** 附件与引用的移除按钮。 */
export declare const X_ICON = "<svg width=\"8\" height=\"8\" viewBox=\"0 0 8 8\" aria-hidden=\"true\"><path d=\"M1.75 1.75l4.5 4.5M6.25 1.75l-4.5 4.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"/></svg>";
/** 工具调用状态 → 胶囊文案与色调。 */
export declare const STATUS: {
    run: {
        label: string;
        tone: string;
    };
    ok: {
        label: string;
        tone: string;
    };
    fail: {
        label: string;
        tone: string;
    };
    ask: {
        label: string;
        tone: string;
    };
    idle: {
        label: string;
        tone: string;
    };
};
/** 长任务状态 → 胶囊文案与色调（job / goal / workflow / dispatch / schedule 共用）。 */
export declare const RUN_STATUS: Record<string, {
    label: string;
    tone: string;
}>;
