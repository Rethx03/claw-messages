export type AgentsMessage = import("../schema.js").AgentsMessage;
export type AgentItem = import("../schema.js").AgentItem;
export type RenderContext = import("./context.js").RenderContext;
/**
 * @param {AgentsMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderAgents(item: AgentsMessage, ctx: RenderContext): HTMLElement;
