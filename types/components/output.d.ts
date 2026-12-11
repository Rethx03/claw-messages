export type ImageMessage = import("../schema.js").ImageMessage;
export type ArtifactMessage = import("../schema.js").ArtifactMessage;
export type MemoryMessage = import("../schema.js").MemoryMessage;
export type NoticeMessage = import("../schema.js").NoticeMessage;
export type RenderContext = import("./context.js").RenderContext;
/**
 * 产出类与异常类：图片、文件产物、记忆写入、异常提示。
 *
 * @typedef {import("../schema.js").ImageMessage} ImageMessage
 * @typedef {import("../schema.js").ArtifactMessage} ArtifactMessage
 * @typedef {import("../schema.js").MemoryMessage} MemoryMessage
 * @typedef {import("../schema.js").NoticeMessage} NoticeMessage
 * @typedef {import("./context.js").RenderContext} RenderContext
 */
/**
 * @param {ImageMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderImage(item: ImageMessage, ctx: RenderContext): HTMLElement;
/**
 * @param {ArtifactMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderArtifact(item: ArtifactMessage, ctx: RenderContext): HTMLElement;
/**
 * @param {MemoryMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderMemory(item: MemoryMessage, ctx: RenderContext): HTMLElement;
/**
 * @param {NoticeMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export declare function renderNotice(item: NoticeMessage, ctx: RenderContext): HTMLElement;
