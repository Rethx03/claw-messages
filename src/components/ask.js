import { el, icon, button } from "../dom.js";

/**
 * 需要用户决定的四种形态：审批卡、危险操作卡、选项、计划。
 * 点了按钮会先在本地把卡片换成结果态，同时把动作抛给宿主。
 *
 * @typedef {import("../schema.js").AskMessage} AskMessage
 * @typedef {import("../schema.js").ChoiceMessage} ChoiceMessage
 * @typedef {import("../schema.js").PlanMessage} PlanMessage
 * @typedef {import("./context.js").RenderContext} RenderContext
 */

/**
 * 预览区下面的计数：让「只看到一部分」这件事说得出口。
 *
 * @param {AskMessage} item
 * @returns {string}
 */
function previewMeta(item) {
  const shown = (item.preview || "").length;
  const total = typeof item.length === "number" ? item.length : shown;
  if (!total) return "";
  return total > shown ? `预览 ${shown} / 共 ${total} 字符` : `共 ${total} 字符`;
}

/**
 * @param {AskMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderAsk(item, ctx) {
  const { doc, icons } = ctx;
  const status = item.status || "pending";
  const box = el(doc, "div", "cm-ask" + (item.danger ? " cm-ask--danger" : ""));
  box.setAttribute("data-status", status);

  const head = el(doc, "div", "cm-ask-head");
  head.appendChild(icon(doc, "cm-ask-ico", item.danger ? icons.alert : icons.lock));
  head.appendChild(el(doc, "span", "cm-ask-title", item.title));
  const tag = item.capability || item.operation;
  if (tag) head.appendChild(el(doc, "span", "cm-ask-kind", tag));
  box.appendChild(head);

  if (item.body) box.appendChild(el(doc, "div", "cm-ask-body", item.body));
  if (item.target) box.appendChild(el(doc, "div", "cm-ask-target", item.target));

  if (item.preview) {
    box.appendChild(el(doc, "pre", "cm-ask-preview", item.preview));
    const meta = previewMeta(item);
    if (meta) box.appendChild(el(doc, "div", "cm-ask-preview-meta", meta));
  }

  if (item.cwd) {
    const row = el(doc, "div", "cm-ask-cwd");
    row.appendChild(el(doc, "span", "cm-ask-cwd-label", "工作目录"));
    row.appendChild(el(doc, "span", "cm-ask-cwd-value", item.cwd));
    box.appendChild(row);
  }

  const actions = el(doc, "div", "cm-ask-actions");

  if (status !== "pending") {
    // 已决态：策略、钩子、自动审阅、缓存命中都不会弹按钮，但结果要看得见。
    const settled = el(doc, "div", "cm-ask-settled");
    settled.appendChild(
      el(doc, "span", "cm-ask-settled-label", status === "allowed" ? "已允许" : "已拒绝"),
    );
    if (item.by) settled.appendChild(el(doc, "span", "cm-ask-settled-by", item.by));
    if (item.reason) settled.appendChild(el(doc, "div", "cm-ask-settled-reason", item.reason));
    actions.appendChild(settled);
    box.appendChild(actions);
    return box;
  }

  /** @param {string} label */
  function settle(label) {
    actions.textContent = "";
    actions.appendChild(el(doc, "span", "cm-ask-hint", label));
  }

  actions.appendChild(
    button(doc, item.danger ? "仍然执行" : "允许", item.danger ? "danger" : "primary", () => {
      ctx.emit({ type: "ask.answer", item, value: "allow" });
      settle(item.danger ? "已执行" : "已允许");
    }),
  );
  actions.appendChild(
    button(doc, "拒绝", "secondary", () => {
      ctx.emit({ type: "ask.answer", item, value: "deny" });
      settle("已拒绝");
    }),
  );
  if (item.hint) actions.appendChild(el(doc, "span", "cm-ask-hint", item.hint));
  if (typeof item.queued === "number" && item.queued > 0) {
    actions.appendChild(el(doc, "span", "cm-ask-queued", `还有 ${item.queued} 个请求在等待`));
  }

  box.appendChild(actions);
  return box;
}

/**
 * @param {ChoiceMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderChoice(item, ctx) {
  const { doc } = ctx;
  const box = el(doc, "div", "cm-choice");
  box.appendChild(el(doc, "div", "cm-choice-q", item.q));

  const opts = el(doc, "div", "cm-choice-opts");
  for (const o of item.options) {
    opts.appendChild(
      button(doc, o, "secondary", () => {
        ctx.emit({ type: "choice.pick", item, value: o, label: o });
        opts.textContent = "";
        opts.appendChild(el(doc, "span", "cm-ask-hint", "已选：" + o));
      }),
    );
  }

  box.appendChild(opts);
  return box;
}

/**
 * @param {PlanMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderPlan(item, ctx) {
  const { doc } = ctx;
  const status = item.status || "pending";
  const box = el(doc, "div", "cm-plan");
  box.setAttribute("data-status", status);

  const head = el(doc, "div", "cm-plan-head", item.title);
  head.appendChild(el(doc, "span", "cm-count", item.steps.length + " 步"));
  box.appendChild(head);

  const list = el(doc, "ol", "cm-plan-steps");
  item.steps.forEach((step, i) => {
    const li = el(doc, "li", "cm-plan-step");
    li.appendChild(el(doc, "span", "cm-n", String(i + 1)));
    li.appendChild(el(doc, "span", null, step));
    list.appendChild(li);
  });
  box.appendChild(list);

  const actions = el(doc, "div", "cm-plan-actions");

  // 已开始或已完成：不再给按钮，重绘后也不会退回可点状态。
  if (status !== "pending") {
    actions.appendChild(el(doc, "span", "cm-ask-hint", status === "done" ? "已完成" : "已开始"));
    box.appendChild(actions);
    return box;
  }

  actions.appendChild(
    button(doc, "开始执行", "primary", () => {
      ctx.emit({ type: "plan.start", item });
      actions.textContent = "";
      actions.appendChild(el(doc, "span", "cm-ask-hint", "已开始"));
    }),
  );
  actions.appendChild(
    button(doc, "改一下", "secondary", () => {
      ctx.emit({ type: "plan.edit", item });
    }),
  );
  box.appendChild(actions);

  return box;
}
