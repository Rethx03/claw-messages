import { el, icon } from "../dom.js";
import { CHEVRON, STATUS } from "../icons.js";

/**
 * 工具调用：一行标题（图标 + 动作 + 对象 + 状态），点开展开内容。
 * 展开内容按结果类型分四种形态：普通文本、diff、终端输出、搜索结果。
 *
 * 展开区靠 data-open + 样式做高度动画，所以这里不再切 hidden；
 * 折叠时样式会把 visibility 收掉，内容仍然不可聚焦。
 *
 * @typedef {import("../schema.js").ToolMessage} ToolMessage
 * @typedef {import("./context.js").RenderContext} RenderContext
 */

/**
 * @param {ToolMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderTool(item, ctx) {
  const { doc, icons } = ctx;
  const box = el(doc, "div", "cm-tool");
  box.setAttribute("data-open", "false");
  const st = STATUS[item.status] || STATUS.ok;

  const head = el(doc, "button", "cm-tool-head");
  head.type = "button";
  head.setAttribute("aria-expanded", "false");
  head.appendChild(icon(doc, "cm-tool-ico", icons[item.icon] || icons.file || ""));
  head.appendChild(el(doc, "span", "cm-tool-name", item.action));
  head.appendChild(el(doc, "span", "cm-tool-target", item.target));

  const pill = el(doc, "span", "cm-pill");
  pill.setAttribute("data-tone", st.tone);
  if (item.status === "run") pill.appendChild(el(doc, "span", "cm-spin"));
  pill.appendChild(doc.createTextNode(st.label));
  head.appendChild(pill);

  const chev = icon(doc, "cm-tool-chev", CHEVRON);
  head.appendChild(chev);

  // 三层：body 负责高度动画，clip 负责裁剪，inner 负责内边距与排布。
  const body = el(doc, "div", "cm-tool-body");
  const clip = el(doc, "div", "cm-tool-body-clip");
  const inner = el(doc, "div", "cm-tool-body-inner");
  body.appendChild(clip);
  clip.appendChild(inner);

  if (item.note) {
    inner.appendChild(el(doc, "div", "cm-tool-note", item.note));
  }

  if (item.input) {
    inner.appendChild(el(doc, "span", "cm-tool-label", "输入"));
    inner.appendChild(el(doc, "pre", "cm-tool-pre", item.input));
  }

  if (item.diff && item.diff.length) {
    inner.appendChild(el(doc, "span", "cm-tool-label", "改动"));
    const diff = el(doc, "ul", "cm-tool-diff");
    for (const d of item.diff) {
      const li = el(doc, "li");
      li.setAttribute("data-kind", d.kind);
      li.appendChild(el(doc, "span", "cm-sign", d.kind === "add" ? "+" : d.kind === "del" ? "−" : " "));
      li.appendChild(el(doc, "span", null, d.text));
      diff.appendChild(li);
    }
    inner.appendChild(diff);
  }

  const termLines = item.term;
  if (termLines && termLines.length) {
    inner.appendChild(el(doc, "span", "cm-tool-label", "输出"));
    const term = el(doc, "pre", "cm-tool-term");
    termLines.forEach((line, i) => {
      term.appendChild(el(doc, "span", line.err ? "cm-term-err" : null, line.text));
      if (i < termLines.length - 1) term.appendChild(doc.createTextNode("\n"));
    });
    inner.appendChild(term);
  }

  if (item.results && item.results.length) {
    inner.appendChild(el(doc, "span", "cm-tool-label", "结果"));
    const list = el(doc, "div", "cm-tool-results");
    for (const r of item.results) {
      const a = el(doc, "a", "cm-tool-result");
      a.href = r.url || "#";
      a.appendChild(el(doc, "span", "cm-title", r.title));
      a.appendChild(el(doc, "span", "cm-host", r.host));
      a.addEventListener("click", (e) => {
        e.preventDefault();
        ctx.emit({ type: "link.open", item, url: r.url || "", label: r.title });
      });
      list.appendChild(a);
    }
    inner.appendChild(list);
  }

  if (item.output) {
    inner.appendChild(el(doc, "span", "cm-tool-label", "输出"));
    inner.appendChild(el(doc, "pre", "cm-tool-pre", item.output));
  }

  head.addEventListener("click", () => {
    const open = box.getAttribute("data-open") === "true";
    box.setAttribute("data-open", String(!open));
    head.setAttribute("aria-expanded", String(!open));
    ctx.emit({ type: "tool.toggle", item, value: !open ? "open" : "closed" });
  });

  box.appendChild(head);

  // 补充信息常驻显示：退出码、是否截断这类事实不该藏在展开区里。
  if (item.meta && item.meta.length) {
    const meta = el(doc, "div", "cm-tool-meta");
    for (const m of item.meta) meta.appendChild(el(doc, "span", "cm-tool-meta-item", m));
    box.appendChild(meta);
  }

  box.appendChild(body);
  return box;
}
