export type ComputerMessage = import("../schema.js").ComputerMessage;
export type ToolStatus = import("../schema.js").ToolStatus;
export type RenderContext = import("./context.js").RenderContext;
export type ComputerPatch = {
    title?: string;
    app?: string;
    status?: ToolStatus;
    note?: string;
    meta?: string[];
};
/**
 * Computer use 状态卡：模型正在操作你的电脑时显示的那一条状态。
 *
 * 这里不画屏幕、不列操作——那是宿主录屏和日志的事。卡片只回答三个问题：
 * 现在是不是正在 computer use 中、在操作什么、还能不能停。
 *
 * 状态就地更新（sync），不整张重绘：跑着的三个点、状态胶囊和说明文字
 * 都只在自己变化时改，衔接处不会闪。
 *
 * 「停止」点了不会立刻结算：先显示「停止中」并收起按钮，等宿主确认；
 * 宿主回写点击前的状态只是还没处理，不会让卡片跳回去。失败时 reject() 恢复按钮。
 *
 * @typedef {import("../schema.js").ComputerMessage} ComputerMessage
 * @typedef {import("../schema.js").ToolStatus} ToolStatus
 * @typedef {import("./context.js").RenderContext} RenderContext
 */
/**
 * @typedef {Object} ComputerPatch
 * @property {string} [title]
 * @property {string} [app]
 * @property {ToolStatus} [status]
 * @property {string} [note]
 * @property {string[]} [meta]
 */
/**
 * @param {ComputerMessage} item
 * @param {RenderContext} ctx
 * @returns {{
 *   node: HTMLElement,
 *   sync: (patch: ComputerPatch) => void,
 *   confirm: (requestId?: string) => string,
 *   reject: (requestId?: string) => string,
 * }}
 */
export declare function buildComputer(item: ComputerMessage, ctx: RenderContext): {
    node: HTMLElement;
    sync: (patch: ComputerPatch) => void;
    confirm: (requestId?: string) => string;
    reject: (requestId?: string) => string;
};
/**
 * @param {ComputerMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderComputer(item: ComputerMessage, ctx: RenderContext): HTMLElement;
