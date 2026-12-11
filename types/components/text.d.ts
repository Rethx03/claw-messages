export type TextMessage = import("../schema.js").TextMessage;
export type CodeMessage = import("../schema.js").CodeMessage;
export type ListMessage = import("../schema.js").ListMessage;
export type TableMessage = import("../schema.js").TableMessage;
export type QuoteMessage = import("../schema.js").QuoteMessage;
export type RenderContext = import("./context.js").RenderContext;
/**
 * 文本类组件：纯文本、代码块、列表、表格、引用。
 * @typedef {import("../schema.js").TextMessage} TextMessage
 * @typedef {import("../schema.js").CodeMessage} CodeMessage
 * @typedef {import("../schema.js").ListMessage} ListMessage
 * @typedef {import("../schema.js").TableMessage} TableMessage
 * @typedef {import("../schema.js").QuoteMessage} QuoteMessage
 * @typedef {import("./context.js").RenderContext} RenderContext
 */
/**
 * 渲染一条文本消息，并交出可增量写入的文本节点。
 * 流式回复靠它：宿主只改 textEl，不必整段重绘。
 *
 * @param {TextMessage} item
 * @param {RenderContext} ctx
 * @returns {{ node: HTMLElement, textEl: HTMLElement }}
 */
export declare function renderTextStream(item: TextMessage, ctx: RenderContext): {
    node: HTMLElement;
    textEl: HTMLElement;
};
/**
 * @param {TextMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderText(item: TextMessage, ctx: RenderContext): HTMLElement;
/**
 * @param {CodeMessage} item
 * @param {RenderContext} ctx
 * @param {(pre: HTMLElement) => void} [fill] 自定义代码区内容，例如高亮后的 HTML
 * @returns {HTMLElement}
 */
export declare function renderCode(item: CodeMessage, ctx: RenderContext, fill?: (pre: HTMLElement) => void): HTMLElement;
/**
 * @param {ListMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderBulletList(item: ListMessage, ctx: RenderContext): HTMLElement;
/**
 * @param {TableMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderTable(item: TableMessage, ctx: RenderContext): HTMLElement;
/**
 * @param {QuoteMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderQuote(item: QuoteMessage, ctx: RenderContext): HTMLElement;
