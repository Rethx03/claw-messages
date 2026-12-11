export type ToolMessage = import("../schema.js").ToolMessage;
export type RenderContext = import("./context.js").RenderContext;
/**
 * 工具调用：一行标题（图标 + 动作 + 对象 + 状态），点开展开内容。
 * 展开内容按结果类型分四种形态：普通文本、diff、终端输出、搜索结果。
 *
 * 展开区靠 data-open + 样式做高度动画，所以这里不再切 hidden；
 * 折叠时样式会把 visibility 收掉，内容仍然不可聚焦。
 *
 * @typedef {import("../schema.js").ToolMessage} ToolMessage
 * @typedef {import("./context.js").RenderContext} RenderContext
 */
/**
 * @param {ToolMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderTool(item: ToolMessage, ctx: RenderContext): HTMLElement;
