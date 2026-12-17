export type JobMessage = import("../schema.js").JobMessage;
export type GoalMessage = import("../schema.js").GoalMessage;
export type WorkflowMessage = import("../schema.js").WorkflowMessage;
export type RunStatus = import("../schema.js").RunStatus;
export type RunProgress = import("../schema.js").RunProgress;
export type RunNotice = import("../schema.js").RunNotice;
export type GoalMetric = import("../schema.js").GoalMetric;
export type ProgressStep = import("../schema.js").ProgressStep;
export type RenderContext = import("./context.js").RenderContext;
export type RunPatch = {
    title?: string;
    status?: RunStatus;
    progress?: RunProgress | null;
    output?: string;
    notice?: RunNotice | null;
    controls?: string[] | null;
    meta?: string[];
    open?: boolean;
    target?: string;
    detail?: string;
    metrics?: GoalMetric[];
    steps?: ProgressStep[];
};
/**
 * @typedef {Object} RunPatch
 * @property {string} [title]
 * @property {RunStatus} [status]
 * @property {RunProgress | null} [progress]
 * @property {string} [output]
 * @property {RunNotice | null} [notice]
 * @property {string[] | null} [controls]
 * @property {string[]} [meta]
 * @property {boolean} [open]
 * @property {string} [target]
 * @property {string} [detail]
 * @property {GoalMetric[]} [metrics]
 * @property {ProgressStep[]} [steps]
 */
/**
 * 搭一张长任务卡，并交出同步函数。
 *
 * 控制按钮点了不会立刻结算：先进入等待（胶囊换成「暂停中」、按钮收起），
 * 宿主确认后才落到目标状态，失败时 reject() 恢复按钮。
 *
 * @param {JobMessage | GoalMessage | WorkflowMessage} item
 * @param {RenderContext} ctx
 * @param {{ streaming?: boolean }} [options]
 * @returns {{
 *   node: HTMLElement,
 *   outputEl: HTMLElement | null,
 *   sync: (patch: RunPatch) => void,
 *   confirm: (requestId?: string) => string,
 *   reject: (requestId?: string) => string,
 * }}
 */
export declare function buildRun(item: JobMessage | GoalMessage | WorkflowMessage, ctx: RenderContext, options?: {
    streaming?: boolean;
}): {
    node: HTMLElement;
    outputEl: HTMLElement | null;
    sync: (patch: RunPatch) => void;
    confirm: (requestId?: string) => string;
    reject: (requestId?: string) => string;
};
/**
 * @param {JobMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderJob(item: JobMessage, ctx: RenderContext): HTMLElement;
/**
 * @param {GoalMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderGoal(item: GoalMessage, ctx: RenderContext): HTMLElement;
/**
 * @param {WorkflowMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderWorkflow(item: WorkflowMessage, ctx: RenderContext): HTMLElement;
