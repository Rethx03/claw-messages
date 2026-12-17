import { el, icon } from "../dom.js";
import { STATUS } from "../icons.js";

/**
 * 斜杠命令卡：命令发出之后的回执。
 *
 * 用户敲了 /compact，这条卡就说这条命令是什么、跑得怎么样、输出了什么。
 * 命令列表和下拉补全是输入框的事，不在这里。
 *
 * @typedef {import("../schema.js").SlashMessage} SlashMessage
 * @typedef {import("./context.js").RenderContext} RenderContext
 */

/**
 * @param {SlashMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderSlash(item, ctx) {
  const { doc, icons } = ctx;
  const status = item.status || "ok";
  const st = STATUS[status] || STATUS.ok;

  const box = el(doc, "div", "cm-slash");
  box.setAttribute("data-status", status);

  const head = el(doc, "div", "cm-slash-head");
  head.appendChild(icon(doc, "cm-slash-ico", icons.slash || ""));
  head.appendChild(el(doc, "span", "cm-slash-name", item.name));
  if (item.args) head.appendChild(el(doc, "span", "cm-slash-args", item.args));

  const pill = el(doc, "span", "cm-pill");
  pill.setAttribute("data-tone", st.tone);
  if (status === "run") pill.appendChild(el(doc, "span", "cm-spin"));
  pill.appendChild(doc.createTextNode(st.label));
  head.appendChild(pill);
  box.appendChild(head);

  if (item.desc) box.appendChild(el(doc, "div", "cm-slash-desc", item.desc));
  if (item.output) box.appendChild(el(doc, "pre", "cm-slash-output", item.output));
  if (item.note) box.appendChild(el(doc, "div", "cm-slash-note", item.note));

  return box;
}
