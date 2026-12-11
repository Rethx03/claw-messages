import { renderText } from "./components/text.js";
export type Message = import("./schema.js").Message;
export type TextMessage = import("./schema.js").TextMessage;
export type ThinkingMessage = import("./schema.js").ThinkingMessage;
export type Role = import("./schema.js").Role;
export type Attachment = import("./schema.js").Attachment;
export type Action = import("./components/context.js").Action;
export type RenderContext = import("./components/context.js").RenderContext;
/**
 * 渲染一条消息。text 默认按 Markdown 渲染，ctx.textRenderer 可以换掉
 * （例如用 renderPlainText 回到纯文本）。
 * 校验不过、kind 未知或渲染抛错时都渲染成一块占位，而不是抛错——
 * 一条坏消息不该让整个对话流消失。
 *
 * @param {Message} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderMessage(item: Message, ctx: RenderContext): HTMLElement;
export type TextStream = {
    /**
     * 当前节点（finish 重绘后会变）
     */
    node: HTMLElement;
    /**
     * 追加一段增量
     */
    push: (delta: string) => void;
    /**
     * 整体替换
     */
    set: (text: string) => void;
    /**
     * 当前文本
     */
    text: () => string;
    /**
     * 合并收尾字段、重绘并返回最终消息
     */
    finish: (patch?: Partial<TextMessage>) => TextMessage;
};
export type ThinkingStream = {
    node: HTMLElement;
    push: (delta: string) => void;
    set: (text: string) => void;
    text: () => string;
    /**
     * 缺省标记为已结束
     */
    finish: (patch?: Partial<ThinkingMessage>) => ThinkingMessage;
};
/**
 * 流式文本控制器：增量写入，不整段重绘。
 * 流式阶段始终是纯文本（快），finish 时按当前文本渲染器重绘一次，
 * 所以 node 用 getter，始终指向最新节点。
 *
 * @typedef {Object} TextStream
 * @property {HTMLElement} node 当前节点（finish 重绘后会变）
 * @property {(delta: string) => void} push 追加一段增量
 * @property {(text: string) => void} set 整体替换
 * @property {() => string} text 当前文本
 * @property {(patch?: Partial<TextMessage>) => TextMessage} finish 合并收尾字段、重绘并返回最终消息
 */
/**
 * 流式思考控制器。
 *
 * @typedef {Object} ThinkingStream
 * @property {HTMLElement} node
 * @property {(delta: string) => void} push
 * @property {(text: string) => void} set
 * @property {() => string} text
 * @property {(patch?: Partial<ThinkingMessage>) => ThinkingMessage} finish 缺省标记为已结束
 */
/**
 * 创建一个消息流。
 *
 * @param {HTMLElement} container 宿主给的空容器
 * @param {Object} [options]
 * @param {"light" | "dark"} [options.theme] 默认 dark
 * @param {(action: Action) => void} [options.onAction] 所有按钮动作都会走这里
 * @param {Record<string, string>} [options.icons] 覆盖或新增图标
 * @param {boolean} [options.markdown] 默认 true；false 时 text 按纯文本渲染
 * @param {(item: TextMessage, ctx: RenderContext) => HTMLElement} [options.textRenderer] 完全接管 text 消息的渲染
 * @returns {{
 *   render: (messages: Message[]) => void,
 *   append: (message: Message) => HTMLElement,
 *   update: (node: HTMLElement, message: Message) => HTMLElement,
 *   remove: (node: HTMLElement) => void,
 *   clear: () => void,
 *   destroy: () => void,
 *   beginText: (options?: { role?: Role, text?: string, atts?: Attachment[] }) => TextStream,
 *   beginThinking: (options?: { text?: string, label?: string, open?: boolean }) => ThinkingStream,
 * }}
 */
export declare function createStream(container: HTMLElement, options?: {
    theme?: "light" | "dark";
    onAction?: (action: Action) => void;
    icons?: Record<string, string>;
    markdown?: boolean;
    textRenderer?: (item: TextMessage, ctx: RenderContext) => HTMLElement;
}): {
    render: (messages: Message[]) => void;
    append: (message: Message) => HTMLElement;
    update: (node: HTMLElement, message: Message) => HTMLElement;
    remove: (node: HTMLElement) => void;
    clear: () => void;
    destroy: () => void;
    beginText: (options?: {
        role?: Role;
        text?: string;
        atts?: Attachment[];
    }) => TextStream;
    beginThinking: (options?: {
        text?: string;
        label?: string;
        open?: boolean;
    }) => ThinkingStream;
};
export { validateMessage, KINDS } from "./schema.js";
export { ICONS, STATUS } from "./icons.js";
/** 纯文本渲染器：给 ctx.textRenderer 用，或 createStream({ markdown: false })。 */
export { renderText as renderPlainText };
