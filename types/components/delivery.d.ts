export type DeliveryMessage = import("../schema.js").DeliveryMessage;
export type DeliveryItem = import("../schema.js").DeliveryItem;
export type RenderContext = import("./context.js").RenderContext;
/**
 * @param {DeliveryMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderDelivery(item: DeliveryMessage, ctx: RenderContext): HTMLElement;
