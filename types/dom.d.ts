/**
 * 极简 DOM 助手。所有渲染函数都通过 ctx.doc 拿 document，
 * 不依赖全局，这样测试里可以注入假 DOM。
 */
/**
 * @template {keyof HTMLElementTagNameMap} T
 * @param {Document} doc
 * @param {T} tag
 * @param {string | null} [cls]
 * @param {string} [text]
 * @returns {HTMLElementTagNameMap[T]}
 */
export declare function el<T extends keyof HTMLElementTagNameMap>(doc: Document, tag: T, cls?: string | null, text?: string): HTMLElementTagNameMap[T];
/**
 * 放一段内联 SVG 图标。
 * @param {Document} doc
 * @param {string} cls
 * @param {string} markup
 * @returns {HTMLSpanElement}
 */
export declare function icon(doc: Document, cls: string, markup: string): HTMLSpanElement;
/**
 * @param {Document} doc
 * @param {string} label
 * @param {"primary" | "secondary" | "danger" | "ghost"} variant
 * @param {() => void} onClick
 * @param {boolean} [compact]
 * @returns {HTMLButtonElement}
 */
export declare function button(doc: Document, label: string, variant: "primary" | "secondary" | "danger" | "ghost", onClick: () => void, compact?: boolean): HTMLButtonElement;
/**
 * @param {Element} node
 */
export declare function clear(node: Element): void;
