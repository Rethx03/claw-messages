import { el, icon, button } from "../dom.js";
import { CHEVRON } from "../icons.js";

/**
 * 过程类：思考中、多步进度、完成总结。
 *
 * @typedef {import("../schema.js").ThinkingMessage} ThinkingMessage
 * @typedef {import("../schema.js").ProgressMessage} ProgressMessage
 * @typedef {import("../schema.js").SummaryMessage} SummaryMessage
 * @typedef {import("./context.js").RenderContext} RenderContext
 */

/**
 * @typedef {Object} ThinkingPatch
 * @property {string} [text]
 * @property {string} [label]
 * @property {boolean} [done]
 * @property {boolean} [open]
 */

/**
 * 搭一个思考块，并交出同步函数。
 * 有推理文本（或处于流式模式）时标题可点开，文本放在折叠区里。
 *
 * @param {ThinkingMessage} item
 * @param {RenderContext} ctx
 * @param {{ streaming?: boolean }} [options]
 * @returns {{ node: HTMLElement, textEl: HTMLElement | null, sync: (patch: ThinkingPatch) => void }}
 */
export function buildThinking(item, ctx, options = {}) {
  const { doc } = ctx;
  const streaming = Boolean(options.streaming);
  const hasBody = streaming || Boolean(item.text);

  const box = el(doc, "div", "cm-thinking");
  const head = hasBody ? el(doc, "button", "cm-thinking-head") : el(doc, "div", "cm-thinking-head");
  if (hasBody) head.setAttribute("type", "button");

  const dots = el(doc, "span", "cm-thinking-dots");
  dots.appendChild(el(doc, "i"));
  dots.appendChild(el(doc, "i"));
  dots.appendChild(el(doc, "i"));
  head.appendChild(dots);

  const labelEl = el(doc, "span", "cm-thinking-label");
  head.appendChild(labelEl);

  if (hasBody) head.appendChild(icon(doc, "cm-thinking-chev", CHEVRON));
  box.appendChild(head);

  /** @type {HTMLElement | null} */
  let textEl = null;
  if (hasBody) {
    // 与工具卡同一套三层结构：body 做高度动画，clip 裁剪，文本自己带内边距。
    const body = el(doc, "div", "cm-thinking-body");
    const clip = el(doc, "div", "cm-thinking-body-clip");
    textEl = el(doc, "div", "cm-thinking-text");
    clip.appendChild(textEl);
    body.appendChild(clip);
    box.appendChild(body);
  }

  /** @type {Required<Pick<ThinkingPatch, "text" | "label" | "done" | "open">>} */
  const state = {
    text: item.text || "",
    label: item.label || "",
    done: item.done === true,
    open: item.open === true,
  };

  function apply() {
    // 结束状态交给样式：三个点淡出并收宽，标签换成「已思考」。
    box.setAttribute("data-done", String(state.done));
    labelEl.textContent = state.label || (state.done ? "已思考" : "正在思考");
    if (!textEl) return;
    if (textEl.textContent !== state.text) textEl.textContent = state.text;
    box.setAttribute("data-open", String(state.open));
    head.setAttribute("aria-expanded", String(state.open));
  }

  /** @param {ThinkingPatch} patch */
  function sync(patch) {
    if (patch.text !== undefined) state.text = patch.text;
    if (patch.label !== undefined) state.label = patch.label;
    if (patch.done !== undefined) state.done = patch.done;
    if (patch.open !== undefined) state.open = patch.open;
    apply();
  }

  apply();

  if (hasBody) {
    head.addEventListener("click", () => {
      state.open = !state.open;
      apply();
      ctx.emit({ type: "thinking.toggle", item, value: state.open ? "open" : "closed" });
    });
  }

  return { node: box, textEl, sync };
}

/**
 * @param {ThinkingMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderThinking(item, ctx) {
  return buildThinking(item, ctx).node;
}

/**
 * @param {ProgressMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderProgress(item, ctx) {
  const { doc, icons } = ctx;
  const box = el(doc, "div", "cm-progress");

  const done = item.steps.filter((s) => s.state === "done").length;
  const head = el(doc, "div", "cm-progress-head", item.title);
  head.appendChild(el(doc, "span", "cm-count", done + " / " + item.steps.length));
  box.appendChild(head);

  const bar = el(doc, "div", "cm-progress-bar");
  const fill = el(doc, "i");
  fill.style.width = Math.round((done / Math.max(item.steps.length, 1)) * 100) + "%";
  bar.appendChild(fill);
  box.appendChild(bar);

  const list = el(doc, "ul", "cm-progress-steps");
  for (const step of item.steps) {
    const li = el(doc, "li", "cm-progress-step");
    li.setAttribute("data-state", step.state);
    if (step.state === "run") {
      const dot = el(doc, "span", "cm-dot");
      dot.appendChild(el(doc, "span", "cm-spin"));
      li.appendChild(dot);
    } else {
      const name = step.state === "done" ? icons.check : step.state === "fail" ? icons.alert : icons.clock;
      li.appendChild(icon(doc, "cm-dot", name));
    }
    li.appendChild(el(doc, "span", null, step.text));
    list.appendChild(li);
  }
  box.appendChild(list);

  return box;
}

/**
 * @param {SummaryMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderSummary(item, ctx) {
  const { doc, icons } = ctx;
  const box = el(doc, "div", "cm-summary");

  const head = el(doc, "div", "cm-summary-head");
  head.appendChild(icon(doc, "cm-summary-ico", icons.check));
  head.appendChild(el(doc, "span", null, item.title));
  box.appendChild(head);

  if (item.stats && item.stats.length) {
    const stats = el(doc, "div", "cm-summary-stats");
    for (const s of item.stats) stats.appendChild(el(doc, "span", null, s));
    box.appendChild(stats);
  }

  if (item.files && item.files.length) {
    const files = el(doc, "ul", "cm-summary-files");
    for (const f of item.files) {
      const li = el(doc, "li", "cm-summary-file");
      li.appendChild(el(doc, "span", null, f.path));
      const delta = el(doc, "span", "cm-delta", f.delta);
      delta.setAttribute("data-kind", f.kind || "add");
      li.appendChild(delta);
      files.appendChild(li);
    }
    box.appendChild(files);
  }

  if (item.actions && item.actions.length) {
    const actions = el(doc, "div", "cm-summary-actions");
    for (const a of item.actions) {
      actions.appendChild(
        button(doc, a, "secondary", () => {
          ctx.emit({ type: "action", item, label: a });
        }),
      );
    }
    box.appendChild(actions);
  }

  return box;
}
