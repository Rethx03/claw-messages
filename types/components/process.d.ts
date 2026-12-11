export type ThinkingMessage = import("../schema.js").ThinkingMessage;
export type ProgressMessage = import("../schema.js").ProgressMessage;
export type SummaryMessage = import("../schema.js").SummaryMessage;
export type RenderContext = import("./context.js").RenderContext;
export type ThinkingPatch = {
    text?: string;
    label?: string;
    done?: boolean;
    open?: boolean;
};
/**
 * 过程类：思考中、多步进度、完成总结。
 *
 * @typedef {import("../schema.js").ThinkingMessage} ThinkingMessage
 * @typedef {import("../schema.js").ProgressMessage} ProgressMessage
 * @typedef {import("../schema.js").SummaryMessage} SummaryMessage
 * @typedef {import("./context.js").RenderContext} RenderContext
 */
/**
 * @typedef {Object} ThinkingPatch
 * @property {string} [text]
 * @property {string} [label]
 * @property {boolean} [done]
 * @property {boolean} [open]
 */
/**
 * 搭一个思考块，并交出同步函数。
 * 有推理文本（或处于流式模式）时标题可点开，文本放在折叠区里。
 *
 * @param {ThinkingMessage} item
 * @param {RenderContext} ctx
 * @param {{ streaming?: boolean }} [options]
 * @returns {{ node: HTMLElement, textEl: HTMLElement | null, sync: (patch: ThinkingPatch) => void }}
 */
export declare function buildThinking(item: ThinkingMessage, ctx: RenderContext, options?: {
    streaming?: boolean;
}): {
    node: HTMLElement;
    textEl: HTMLElement | null;
    sync: (patch: ThinkingPatch) => void;
};
/**
 * @param {ThinkingMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderThinking(item: ThinkingMessage, ctx: RenderContext): HTMLElement;
/**
 * @param {ProgressMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderProgress(item: ProgressMessage, ctx: RenderContext): HTMLElement;
/**
 * @param {SummaryMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderSummary(item: SummaryMessage, ctx: RenderContext): HTMLElement;
