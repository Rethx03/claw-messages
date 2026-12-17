export type ConnectMessage = import("../schema.js").ConnectMessage;
export type ConnectEntry = import("../schema.js").ConnectEntry;
export type ConnectState = import("../schema.js").ConnectState;
export type RenderContext = import("./context.js").RenderContext;
/**
 * @param {ConnectMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderConnect(item: ConnectMessage, ctx: RenderContext): HTMLElement;
