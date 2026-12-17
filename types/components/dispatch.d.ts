export type DispatchMessage = import("../schema.js").DispatchMessage;
export type DispatchTask = import("../schema.js").DispatchTask;
export type RunStatus = import("../schema.js").RunStatus;
export type RenderContext = import("./context.js").RenderContext;
/**
 * @param {DispatchMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderDispatch(item: DispatchMessage, ctx: RenderContext): HTMLElement;
