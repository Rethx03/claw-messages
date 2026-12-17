import { el, icon, button } from "../dom.js";
import { RUN_STATUS } from "../icons.js";

/**
 * 子代理任务分发和回调：派出去的任务谁在跑、谁回来了、回调说了什么。
 * 和子代理列表（agents）的区别是这里按任务看，不按代理看。
 *
 * @typedef {import("../schema.js").DispatchMessage} DispatchMessage
 * @typedef {import("../schema.js").DispatchTask} DispatchTask
 * @typedef {import("../schema.js").RunStatus} RunStatus
 * @typedef {import("./context.js").RenderContext} RenderContext
 */

/**
 * @param {RunStatus} state
 * @param {Record<string, string>} icons
 * @returns {string}
 */
function stateIcon(state, icons) {
  if (state === "ok") return icons.check || "";
  if (state === "fail") return icons.alert || "";
  if (state === "idle") return icons.stop || "";
  return icons.clock || "";
}

/**
 * @param {DispatchMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderDispatch(item, ctx) {
  const { doc, icons } = ctx;
  const box = el(doc, "div", "cm-dispatch");

  const called = item.tasks.filter((t) => t.state === "ok").length;
  const head = el(doc, "div", "cm-dispatch-head");
  head.appendChild(icon(doc, "cm-dispatch-ico", icons.agent || ""));
  head.appendChild(el(doc, "span", "cm-dispatch-title", item.title || "任务分发"));
  head.appendChild(el(doc, "span", "cm-count", called + " 已回调 / 共 " + item.tasks.length));
  box.appendChild(head);

  const list = el(doc, "ul", "cm-dispatch-list");
  for (const task of item.tasks) {
    const li = el(doc, "li", "cm-dispatch-task");
    li.setAttribute("data-state", task.state);

    const dot = el(doc, "span", "cm-dispatch-dot");
    li.appendChild(dot);

    /** @param {RunStatus} state */
    function paintDot(state) {
      dot.textContent = "";
      if (state === "run") dot.appendChild(el(doc, "span", "cm-spin"));
      else dot.appendChild(icon(doc, "cm-dispatch-state-ico", stateIcon(state, icons)));
    }
    paintDot(task.state);

    const text = el(doc, "div", "cm-dispatch-text");
    if (task.agent) text.appendChild(el(doc, "span", "cm-dispatch-agent", task.agent));
    text.appendChild(el(doc, "span", "cm-dispatch-task-text", task.task));
    if (task.callback) {
      text.appendChild(el(doc, "span", "cm-dispatch-callback", "回调：" + task.callback));
    }
    li.appendChild(text);

    const pill = el(doc, "span", "cm-pill");
    li.appendChild(pill);

    /** @param {RunStatus} state */
    function paintPill(state) {
      const st = RUN_STATUS[state] || RUN_STATUS.run;
      pill.textContent = "";
      pill.setAttribute("data-tone", st.tone);
      pill.appendChild(doc.createTextNode(st.label));
    }
    paintPill(task.state);

    const actions = el(doc, "div", "cm-dispatch-actions");
    li.appendChild(actions);

    if (task.state === "queued" || task.state === "run" || task.state === "paused") {
      actions.appendChild(
        button(
          doc,
          "取消",
          "ghost",
          () => {
            ctx.emit({ type: "dispatch.cancel", item, value: task.id, label: task.task });
            li.setAttribute("data-state", "idle");
            paintDot("idle");
            paintPill("idle");
            actions.textContent = "";
            actions.appendChild(el(doc, "span", "cm-ask-hint", "已取消"));
          },
          true,
        ),
      );
    } else if (task.state === "fail" || task.state === "idle") {
      actions.appendChild(
        button(
          doc,
          "重试",
          "secondary",
          () => {
            ctx.emit({ type: "dispatch.retry", item, value: task.id, label: task.task });
          },
          true,
        ),
      );
    }

    list.appendChild(li);
  }
  box.appendChild(list);

  return box;
}
