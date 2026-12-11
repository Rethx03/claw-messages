export type AskMessage = import("../schema.js").AskMessage;
export type ChoiceMessage = import("../schema.js").ChoiceMessage;
export type PlanMessage = import("../schema.js").PlanMessage;
export type RenderContext = import("./context.js").RenderContext;
/**
 * @param {AskMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderAsk(item: AskMessage, ctx: RenderContext): HTMLElement;
/**
 * @param {ChoiceMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderChoice(item: ChoiceMessage, ctx: RenderContext): HTMLElement;
/**
 * @param {PlanMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderPlan(item: PlanMessage, ctx: RenderContext): HTMLElement;
