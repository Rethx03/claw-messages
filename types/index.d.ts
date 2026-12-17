import { renderText } from "./components/text.js";
export type Message = import("./schema.js").Message;
export type TextMessage = import("./schema.js").TextMessage;
export type ThinkingMessage = import("./schema.js").ThinkingMessage;
export type Role = import("./schema.js").Role;
export type Attachment = import("./schema.js").Attachment;
export type RunStatus = import("./schema.js").RunStatus;
export type RunProgress = import("./schema.js").RunProgress;
export type ToolStatus = import("./schema.js").ToolStatus;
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
export type RunStream = {
    node: HTMLElement;
    /**
     * 追加一段输出增量
     */
    push: (delta: string) => void;
    /**
     * 整体替换输出
     */
    setOutput: (text: string) => void;
    /**
     * 当前输出
     */
    output: () => string;
    /**
     * 更新进度，传 null 收掉进度条
     */
    progress: (progress: RunProgress | null) => void;
    /**
     * 更新状态
     */
    status: (status: RunStatus) => void;
    /**
     * 中途改字段（指标、步骤这类结构化字段），节点不变
     */
    update: (patch?: Record<string, any>) => any;
    /**
     * 合并收尾字段并返回最终消息
     */
    finish: (patch?: Record<string, any>) => any;
    /**
     * 确认点击的控制：结算成目标状态
     */
    confirm: (requestId?: string) => any;
    /**
     * 拒绝这次控制：恢复点击前的状态和按钮
     */
    reject: (requestId?: string) => any;
};
export type RunBeginOptions = {
    /**
     * 必填：收尾的消息要能过校验、存下来回放
     */
    title: string;
    target?: string;
    detail?: string;
    /**
     * 缺省 run
     */
    status?: RunStatus;
    output?: string;
    progress?: RunProgress;
    meta?: string[];
    open?: boolean;
};
export type ComputerStream = {
    node: HTMLElement;
    /**
     * 更新状态
     */
    status: (status: ToolStatus) => void;
    /**
     * 更新当前在做什么
     */
    note: (text: string) => void;
    /**
     * 中途改字段，节点不变
     */
    update: (patch?: Record<string, any>) => any;
    /**
     * 合并收尾字段并返回最终消息
     */
    finish: (patch?: Record<string, any>) => any;
    /**
     * 确认这次停止：结算成已取消
     */
    confirm: (requestId?: string) => any;
    /**
     * 拒绝这次停止：恢复点击前的状态和按钮
     */
    reject: (requestId?: string) => any;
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
 * 流式长任务控制器（job / goal / workflow 共用）：
 * 持续输出、进度和完成通知都能增量更新，不必整段重绘。
 *
 * @typedef {Object} RunStream
 * @property {HTMLElement} node
 * @property {(delta: string) => void} push 追加一段输出增量
 * @property {(text: string) => void} setOutput 整体替换输出
 * @property {() => string} output 当前输出
 * @property {(progress: RunProgress | null) => void} progress 更新进度，传 null 收掉进度条
 * @property {(status: RunStatus) => void} status 更新状态
 * @property {(patch?: Record<string, any>) => any} update 中途改字段（指标、步骤这类结构化字段），节点不变
 * @property {(patch?: Record<string, any>) => any} finish 合并收尾字段并返回最终消息
 * @property {(requestId?: string) => any} confirm 确认点击的控制：结算成目标状态
 * @property {(requestId?: string) => any} reject 拒绝这次控制：恢复点击前的状态和按钮
 */
/**
 * @typedef {Object} RunBeginOptions
 * @property {string} title 必填：收尾的消息要能过校验、存下来回放
 * @property {string} [target]
 * @property {string} [detail]
 * @property {RunStatus} [status] 缺省 run
 * @property {string} [output]
 * @property {RunProgress} [progress]
 * @property {string[]} [meta]
 * @property {boolean} [open]
 */
/**
 * computer use 状态控制器：状态和说明就地更新，不重绘整张卡。
 *
 * @typedef {Object} ComputerStream
 * @property {HTMLElement} node
 * @property {(status: ToolStatus) => void} status 更新状态
 * @property {(text: string) => void} note 更新当前在做什么
 * @property {(patch?: Record<string, any>) => any} update 中途改字段，节点不变
 * @property {(patch?: Record<string, any>) => any} finish 合并收尾字段并返回最终消息
 * @property {(requestId?: string) => any} confirm 确认这次停止：结算成已取消
 * @property {(requestId?: string) => any} reject 拒绝这次停止：恢复点击前的状态和按钮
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
 *   beginJob: (options: RunBeginOptions) => RunStream,
 *   beginGoal: (options: RunBeginOptions) => RunStream,
 *   beginWorkflow: (options: RunBeginOptions) => RunStream,
 *   beginComputer: (options?: { title?: string, app?: string, status?: ToolStatus, note?: string, meta?: string[] }) => ComputerStream,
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
    beginJob: (options: RunBeginOptions) => RunStream;
    beginGoal: (options: RunBeginOptions) => RunStream;
    beginWorkflow: (options: RunBeginOptions) => RunStream;
    beginComputer: (options?: {
        title?: string;
        app?: string;
        status?: ToolStatus;
        note?: string;
        meta?: string[];
    }) => ComputerStream;
};
export { validateMessage, KINDS } from "./schema.js";
export { ICONS, STATUS, RUN_STATUS } from "./icons.js";
/** 纯文本渲染器：给 ctx.textRenderer 用，或 createStream({ markdown: false })。 */
export { renderText as renderPlainText };
