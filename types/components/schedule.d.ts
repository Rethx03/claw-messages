export type ScheduleMessage = import("../schema.js").ScheduleMessage;
export type ScheduleTask = import("../schema.js").ScheduleTask;
export type RenderContext = import("./context.js").RenderContext;
/**
 * 定时任务：什么时候跑、下次什么时候跑、还开不开。
 * 每条任务独立控制：停用 / 启用、立即运行、编辑。
 *
 * @typedef {import("../schema.js").ScheduleMessage} ScheduleMessage
 * @typedef {import("../schema.js").ScheduleTask} ScheduleTask
 * @typedef {import("./context.js").RenderContext} RenderContext
 */
/**
 * @param {ScheduleMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderSchedule(item: ScheduleMessage, ctx: RenderContext): HTMLElement;
