import { el, icon, button } from "../dom.js";
import { ICONS } from "../icons.js";

/**
 * 文本类组件：纯文本、代码块、列表、表格、引用。
 * @typedef {import("../schema.js").TextMessage} TextMessage
 * @typedef {import("../schema.js").CodeMessage} CodeMessage
 * @typedef {import("../schema.js").ListMessage} ListMessage
 * @typedef {import("../schema.js").TableMessage} TableMessage
 * @typedef {import("../schema.js").QuoteMessage} QuoteMessage
 * @typedef {import("./context.js").RenderContext} RenderContext
 */

/**
 * 渲染一条文本消息，并交出可增量写入的文本节点。
 * 流式回复靠它：宿主只改 textEl，不必整段重绘。
 *
 * @param {TextMessage} item
 * @param {RenderContext} ctx
 * @returns {{ node: HTMLElement, textEl: HTMLElement }}
 */
export function renderTextStream(item, ctx) {
  const { doc } = ctx;
  const node = el(doc, "div", "cm-msg cm-msg--" + (item.role || "bot"));

  if (item.atts && item.atts.length) {
    const atts = el(doc, "div", "cm-msg-atts");
    for (const a of item.atts) {
      if (a.kind === "image") {
        const img = el(doc, "img", "cm-msg-att-image");
        img.src = a.src || "";
        img.alt = a.name;
        atts.appendChild(img);
      } else {
        const chip = el(doc, "div", "cm-msg-att-file");
        chip.appendChild(icon(doc, "cm-att-ico", ICONS.file));
        chip.appendChild(el(doc, "span", "cm-att-name", a.name));
        if (a.size) chip.appendChild(el(doc, "span", "cm-att-size", a.size));
        atts.appendChild(chip);
      }
    }
    node.appendChild(atts);
  }

  const textEl = el(doc, "div", "cm-msg-text", item.text || "");
  node.appendChild(textEl);
  return { node, textEl };
}

/**
 * @param {TextMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderText(item, ctx) {
  return renderTextStream(item, ctx).node;
}

/**
 * @param {CodeMessage} item
 * @param {RenderContext} ctx
 * @param {(pre: HTMLElement) => void} [fill] 自定义代码区内容，例如高亮后的 HTML
 * @returns {HTMLElement}
 */
export function renderCode(item, ctx, fill) {
  const { doc } = ctx;
  const box = el(doc, "div", "cm-msg-code");
  const head = el(doc, "div", "cm-msg-code-head", item.lang);

  const copy = el(doc, "button", "cm-msg-code-copy", "复制");
  copy.type = "button";
  copy.addEventListener("click", () => {
    ctx.emit({ type: "code.copy", item, text: item.code });
    copy.textContent = "已复制";
    setTimeout(() => {
      copy.textContent = "复制";
    }, 1400);
  });

  head.appendChild(copy);
  box.appendChild(head);

  const pre = el(doc, "pre");
  if (fill) fill(pre);
  else pre.textContent = item.code;
  box.appendChild(pre);
  return box;
}

/**
 * @param {ListMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderBulletList(item, ctx) {
  const { doc } = ctx;
  const node = el(doc, item.ordered ? "ol" : "ul", "cm-msg-list" + (item.ordered ? " cm-msg-list--ordered" : ""));
  for (const t of item.items) node.appendChild(el(doc, "li", null, t));
  return node;
}

/**
 * @param {TableMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderTable(item, ctx) {
  const { doc } = ctx;
  const box = el(doc, "div", "cm-msg-table");
  const table = el(doc, "table");

  const thead = el(doc, "thead");
  const hr = el(doc, "tr");
  for (const h of item.head) hr.appendChild(el(doc, "th", null, h));
  thead.appendChild(hr);
  table.appendChild(thead);

  const tbody = el(doc, "tbody");
  for (const row of item.rows) {
    const tr = el(doc, "tr");
    for (const cell of row) tr.appendChild(el(doc, "td", null, cell));
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);

  box.appendChild(table);
  return box;
}

/**
 * @param {QuoteMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderQuote(item, ctx) {
  return el(ctx.doc, "blockquote", "cm-msg-quote", item.text);
}
