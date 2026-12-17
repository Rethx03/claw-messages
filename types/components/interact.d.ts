export type QaMessage = import("../schema.js").QaMessage;
export type RenderContext = import("./context.js").RenderContext;
/**
 * 问答卡：问一句，给几个入口。
 * 点了就本地换成结果态，宿主拿到动作后可以重绘覆盖。
 *
 * @typedef {import("../schema.js").QaMessage} QaMessage
 * @typedef {import("./context.js").RenderContext} RenderContext
 */
/**
 * @param {QaMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderQa(item: QaMessage, ctx: RenderContext): HTMLElement;
