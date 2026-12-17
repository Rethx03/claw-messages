/**
 * @typedef {import("../schema.js").Message} Message
 * @typedef {import("../schema.js").TextMessage} TextMessage
 *
 * @typedef {Object} Action
 * @property {string} type 例如 "ask.answer"、"choice.pick"、"action"
 * @property {Message} item 触发这条动作的消息
 * @property {string} [label] 按钮上的文字
 * @property {string} [value] 选项值、决策值
 * @property {string} [text] 附带文本，例如要复制的代码
 * @property {string} [url] 链接地址
 * @property {string} [requestId] 控制的回执 ID：confirm / reject 凭它对账，迟到的旧回执不会误结算
 *
 * @typedef {Object} RenderContext
 * @property {Document} doc
 * @property {Record<string, string>} icons
 * @property {(action: Action) => void} emit
 * @property {(item: TextMessage, ctx: RenderContext) => HTMLElement} [textRenderer] 接管 text 消息的渲染；缺省走 Markdown
 */

export {};
