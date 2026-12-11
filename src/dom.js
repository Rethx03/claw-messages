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
export function el(doc, tag, cls, text) {
  const node = doc.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

/**
 * 放一段内联 SVG 图标。
 * @param {Document} doc
 * @param {string} cls
 * @param {string} markup
 * @returns {HTMLSpanElement}
 */
export function icon(doc, cls, markup) {
  const span = el(doc, "span", cls);
  span.innerHTML = markup;
  return span;
}

/**
 * @param {Document} doc
 * @param {string} label
 * @param {"primary" | "secondary" | "danger" | "ghost"} variant
 * @param {() => void} onClick
 * @param {boolean} [compact]
 * @returns {HTMLButtonElement}
 */
export function button(doc, label, variant, onClick, compact) {
  const b = el(doc, "button", "cm-btn cm-btn--" + variant + (compact ? " cm-btn--compact" : ""), label);
  b.type = "button";
  b.addEventListener("click", onClick);
  return b;
}

/**
 * @param {Element} node
 */
export function clear(node) {
  node.textContent = "";
}
