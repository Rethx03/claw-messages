export type Message = import("./schema.js").Message;
export type TextMessage = import("./schema.js").TextMessage;
export type RenderContext = import("./components/context.js").RenderContext;
export type MdToken = any;
/**
 * 把一段 Markdown 渲染成节点。
 *
 * @param {string} text
 * @param {RenderContext} ctx
 * @param {Message} [item] 动作回调里带的消息
 * @returns {HTMLElement}
 */
export declare function renderMarkdown(text: string, ctx: RenderContext, item?: Message): HTMLElement;
/**
 * 接管 text 消息的渲染：附件照常显示，正文走 Markdown。
 * 交给 createStream 的 textRenderer 用。
 *
 * @returns {(item: TextMessage, ctx: RenderContext) => HTMLElement}
 */
export declare function createMarkdownTextRenderer(): (item: TextMessage, ctx: RenderContext) => HTMLElement;
