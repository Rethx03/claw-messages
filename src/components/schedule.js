import { el, icon, button } from "../dom.js";
import { RUN_STATUS } from "../icons.js";

/**
 * 定时任务：什么时候跑、下次什么时候跑、还开不开。
 * 每条任务独立控制：停用 / 启用、立即运行、编辑。
 *
 * @typedef {import("../schema.js").ScheduleMessage} ScheduleMessage
 * @typedef {import("../schema.js").ScheduleTask} ScheduleTask
 * @typedef {import("./context.js").RenderContext} RenderContext
 */

/**
 * @param {ScheduleMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderSchedule(item, ctx) {
  const { doc, icons } = ctx;
  const box = el(doc, "div", "cm-schedule");

  let enabledCount = item.tasks.filter((t) => t.enabled !== false).length;
  const head = el(doc, "div", "cm-schedule-head");
  head.appendChild(icon(doc, "cm-schedule-ico", icons.clock || ""));
  head.appendChild(el(doc, "span", "cm-schedule-title", item.title || "定时任务"));
  const countEl = el(doc, "span", "cm-count");
  head.appendChild(countEl);
  box.appendChild(head);

  /** 顶部的启用计数跟着本地点的启停走，不然停用完数字还对不上。 */
  function paintCount() {
    countEl.textContent = enabledCount + " 启用 / 共 " + item.tasks.length;
  }
  paintCount();

  const list = el(doc, "ul", "cm-schedule-list");
  for (const task of item.tasks) {
    const li = el(doc, "li", "cm-schedule-task");
    let enabled = task.enabled !== false;
    li.setAttribute("data-enabled", String(enabled));

    const text = el(doc, "div", "cm-schedule-text");
    text.appendChild(el(doc, "span", "cm-schedule-name", task.name));
    text.appendChild(el(doc, "span", "cm-schedule-cron", task.cron));
    if (task.next) text.appendChild(el(doc, "span", "cm-schedule-next", "下次 " + task.next));
    if (task.last) text.appendChild(el(doc, "span", "cm-schedule-last", "上次 " + task.last));
    li.appendChild(text);

    if (task.status) {
      const st = RUN_STATUS[task.status] || RUN_STATUS.run;
      const pill = el(doc, "span", "cm-pill");
      pill.setAttribute("data-tone", st.tone);
      pill.appendChild(doc.createTextNode(st.label));
      li.appendChild(pill);
    }

    const actions = el(doc, "div", "cm-schedule-actions");
    li.appendChild(actions);

    function paintActions() {
      actions.textContent = "";
      actions.appendChild(
        button(
          doc,
          enabled ? "停用" : "启用",
          "ghost",
          () => {
            enabled = !enabled;
            enabledCount += enabled ? 1 : -1;
            li.setAttribute("data-enabled", String(enabled));
            ctx.emit({
              type: "schedule.toggle",
              item,
              value: task.id,
              label: task.name,
              text: enabled ? "on" : "off",
            });
            paintActions();
            paintCount();
          },
          true,
        ),
      );
      actions.appendChild(
        button(
          doc,
          "立即运行",
          "secondary",
          () => {
            ctx.emit({ type: "schedule.run", item, value: task.id, label: task.name });
          },
          true,
        ),
      );
      actions.appendChild(
        button(
          doc,
          "编辑",
          "ghost",
          () => {
            ctx.emit({ type: "schedule.edit", item, value: task.id, label: task.name });
          },
          true,
        ),
      );
    }

    paintActions();
    list.appendChild(li);
  }
  box.appendChild(list);

  return box;
}
