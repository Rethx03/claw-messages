import { el, icon, button } from "../dom.js";

/**
 * 交付卡片：把已有的附件、图片和文件产物条目收成一张卡。
 * 条目本身不重复定义，这里只负责排布和「打开」这一个动作。
 *
 * @typedef {import("../schema.js").DeliveryMessage} DeliveryMessage
 * @typedef {import("../schema.js").DeliveryItem} DeliveryItem
 * @typedef {import("./context.js").RenderContext} RenderContext
 */

/** 条目类型 → 图标名。 */
const TYPE_ICONS = { att: "clip", image: "shot", artifact: "file" };

/**
 * @param {DeliveryMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderDelivery(item, ctx) {
  const { doc, icons } = ctx;
  const box = el(doc, "div", "cm-delivery");

  const head = el(doc, "div", "cm-delivery-head");
  head.appendChild(icon(doc, "cm-delivery-ico", icons.clip || icons.file || ""));
  head.appendChild(el(doc, "span", "cm-delivery-title", item.title || "交付"));
  head.appendChild(el(doc, "span", "cm-count", String(item.items.length)));
  box.appendChild(head);

  if (item.summary) box.appendChild(el(doc, "div", "cm-delivery-summary", item.summary));

  const list = el(doc, "ul", "cm-delivery-list");
  for (const entry of item.items) {
    const li = el(doc, "li", "cm-delivery-item");
    li.setAttribute("data-kind", entry.kind);

    if (entry.kind === "image" && entry.src) {
      const img = el(doc, "img", "cm-delivery-thumb");
      img.src = entry.src;
      img.alt = entry.name;
      li.appendChild(img);
    } else {
      li.appendChild(
        icon(doc, "cm-delivery-item-ico", icons[TYPE_ICONS[entry.kind]] || icons.file || ""),
      );
    }

    const text = el(doc, "div", "cm-delivery-text");
    text.appendChild(el(doc, "span", "cm-delivery-name", entry.name));
    if (entry.meta) text.appendChild(el(doc, "span", "cm-delivery-meta", entry.meta));
    li.appendChild(text);

    li.appendChild(
      button(
        doc,
        "打开",
        "secondary",
        () => {
          // value 是条目 ID：同名文件可能来自不同目录，宿主要靠 ID 解析对应文件。
          ctx.emit({ type: "delivery.open", item, value: entry.id, label: entry.name });
        },
        true,
      ),
    );

    list.appendChild(li);
  }
  box.appendChild(list);

  return box;
}
