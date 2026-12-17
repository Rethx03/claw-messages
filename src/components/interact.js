import { el, icon, button } from "../dom.js";

/**
 * 问答卡：问一句，给几个入口。
 * 点了就本地换成结果态，宿主拿到动作后可以重绘覆盖。
 *
 * @typedef {import("../schema.js").QaMessage} QaMessage
 * @typedef {import("./context.js").RenderContext} RenderContext
 */

/**
 * @param {QaMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderQa(item, ctx) {
  const { doc, icons } = ctx;
  const status = item.status || "pending";

  const box = el(doc, "div", "cm-qa");
  box.setAttribute("data-status", status);

  const head = el(doc, "div", "cm-qa-head");
  head.appendChild(icon(doc, "cm-qa-ico", icons.chat || icons.agent || ""));
  head.appendChild(el(doc, "div", "cm-qa-q", item.q));
  box.appendChild(head);

  if (item.hint) box.appendChild(el(doc, "div", "cm-qa-hint", item.hint));

  const body = el(doc, "div", "cm-qa-body");
  box.appendChild(body);

  // 已答或跳过：不再给输入，只显示结果。
  if (status !== "pending") {
    body.appendChild(
      el(
        doc,
        "span",
        "cm-qa-answer",
        status === "skipped" ? "已跳过" : "已回答：" + (item.answer || ""),
      ),
    );
    return box;
  }

  /** @param {string} label */
  function settle(label) {
    body.textContent = "";
    body.appendChild(el(doc, "span", "cm-qa-answer", label));
  }

  /** @param {unknown} value */
  function answer(value) {
    const text = String(value == null ? "" : value).trim();
    if (!text) return;
    ctx.emit({ type: "qa.answer", item, value: text, text });
    box.setAttribute("data-status", "answered");
    settle("已回答：" + text);
  }

  if (item.options && item.options.length) {
    const opts = el(doc, "div", "cm-qa-opts");
    for (const option of item.options) {
      opts.appendChild(
        button(doc, option, "secondary", () => {
          answer(option);
        }),
      );
    }
    body.appendChild(opts);
  }

  const row = el(doc, "div", "cm-qa-row");
  const input = el(doc, "input", "cm-qa-input");
  input.type = "text";
  input.placeholder = item.placeholder || "输入你的回答";
  input.setAttribute("aria-label", item.q);
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    // 输入法组词中的回车是选词，不是提交。
    if (event.isComposing) return;
    event.preventDefault();
    answer(input.value);
  });
  row.appendChild(input);
  row.appendChild(
    button(
      doc,
      "发送",
      "primary",
      () => {
        answer(input.value);
      },
      true,
    ),
  );
  body.appendChild(row);

  body.appendChild(
    button(
      doc,
      "跳过",
      "ghost",
      () => {
        ctx.emit({ type: "qa.skip", item });
        box.setAttribute("data-status", "skipped");
        settle("已跳过");
      },
      true,
    ),
  );

  return box;
}
