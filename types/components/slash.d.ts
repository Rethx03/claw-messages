export type SlashMessage = import("../schema.js").SlashMessage;
export type RenderContext = import("./context.js").RenderContext;
/**
 * 斜杠命令卡：命令发出之后的回执。
 *
 * 用户敲了 /compact，这条卡就说这条命令是什么、跑得怎么样、输出了什么。
 * 命令列表和下拉补全是输入框的事，不在这里。
 *
 * @typedef {import("../schema.js").SlashMessage} SlashMessage
 * @typedef {import("./context.js").RenderContext} RenderContext
 */
/**
 * @param {SlashMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderSlash(item: SlashMessage, ctx: RenderContext): HTMLElement;
