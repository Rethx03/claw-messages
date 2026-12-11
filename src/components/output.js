import { el, icon, button } from "../dom.js";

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
export function renderImage(item, ctx) {
  const { doc } = ctx;
  const fig = el(doc, "figure", "cm-msg-image");
  const img = el(doc, "img");
  img.src = item.src;
  img.alt = item.caption || "";
  fig.appendChild(img);
  if (item.caption) fig.appendChild(el(doc, "figcaption", null, item.caption));
  return fig;
}

/**
 * @param {ArtifactMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderArtifact(item, ctx) {
  const { doc, icons } = ctx;
  const box = el(doc, "div", "cm-artifact");
  box.appendChild(icon(doc, "cm-artifact-ico", icons.file));

  const text = el(doc, "div", "cm-artifact-text");
  text.appendChild(el(doc, "div", "cm-artifact-name", item.name));
  text.appendChild(el(doc, "div", "cm-artifact-meta", item.meta));
  box.appendChild(text);

  box.appendChild(
    button(
      doc,
      "打开",
      "secondary",
      () => {
        ctx.emit({ type: "artifact.open", item, label: item.name });
      },
      true,
    ),
  );
  return box;
}

/**
 * @param {MemoryMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderMemory(item, ctx) {
  const { doc, icons } = ctx;
  const box = el(doc, "div", "cm-memory");
  box.appendChild(icon(doc, "cm-memory-ico", icons.bookmark));
  box.appendChild(el(doc, "span", "cm-memory-text", item.text));
  box.appendChild(
    button(
      doc,
      "撤销",
      "ghost",
      () => {
        ctx.emit({ type: "memory.undo", item, text: item.text });
        box.textContent = "";
        box.appendChild(el(doc, "span", "cm-memory-text", "已撤销"));
      },
      true,
    ),
  );
  return box;
}

/**
 * @param {NoticeMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderNotice(item, ctx) {
  const { doc, icons } = ctx;
  const tone = item.tone || "";
  const box = el(doc, "div", "cm-notice");
  box.setAttribute("data-tone", tone);

  const name = tone === "fail" ? icons.alert : tone === "warn" ? icons.clock : icons.stop;
  box.appendChild(icon(doc, "cm-notice-ico", name));

  const text = el(doc, "div", "cm-notice-text");
  text.appendChild(el(doc, "div", "cm-notice-title", item.title));
  if (item.detail) text.appendChild(el(doc, "div", "cm-notice-detail", item.detail));

  if (item.actions && item.actions.length) {
    const actions = el(doc, "div", "cm-notice-actions");
    for (const a of item.actions) {
      actions.appendChild(
        button(
          doc,
          a,
          "secondary",
          () => {
            ctx.emit({ type: "action", item, label: a });
          },
          true,
        ),
      );
    }
    text.appendChild(actions);
  }

  box.appendChild(text);
  return box;
}
