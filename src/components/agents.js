import { el, icon } from "../dom.js";

/**
 * 子代理列表：谁在跑、谁空闲、谁已结束。
 * 运行时没有子代理事件，宿主把 control.children / agentState 的结果整成一条消息发过来。
 *
 * @typedef {import("../schema.js").AgentsMessage} AgentsMessage
 * @typedef {import("../schema.js").AgentItem} AgentItem
 * @typedef {import("./context.js").RenderContext} RenderContext
 */

/** @param {AgentItem["state"]} state */
function stateLabel(state) {
  return state === "running" ? "进行中" : state === "idle" ? "空闲" : "已结束";
}

/** @param {AgentItem["state"]} state */
function stateTone(state) {
  return state === "running" ? "run" : state === "idle" ? "ok" : "idle";
}

/**
 * @param {AgentsMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderAgents(item, ctx) {
  const { doc, icons } = ctx;
  const box = el(doc, "div", "cm-agents");

  const running = item.agents.filter((a) => a.state === "running").length;
  const head = el(doc, "div", "cm-agents-head", item.title || "子代理");
  head.appendChild(el(doc, "span", "cm-count", `${running} 进行中 / 共 ${item.agents.length}`));
  box.appendChild(head);

  const list = el(doc, "ul", "cm-agents-list");
  for (const agent of item.agents) {
    const li = el(doc, "li", "cm-agent");
    li.setAttribute("data-state", agent.state);

    const dot = el(doc, "span", "cm-agent-dot");
    if (agent.state === "running") {
      dot.appendChild(el(doc, "span", "cm-spin"));
    } else {
      dot.appendChild(icon(doc, "cm-agent-ico", agent.state === "idle" ? icons.clock : icons.stop));
    }
    li.appendChild(dot);

    const text = el(doc, "div", "cm-agent-text");
    text.appendChild(el(doc, "span", "cm-agent-name", agent.name || agent.id));
    if (agent.role) text.appendChild(el(doc, "span", "cm-agent-role", agent.role));
    if (agent.task) text.appendChild(el(doc, "span", "cm-agent-task", agent.task));
    li.appendChild(text);

    const pill = el(doc, "span", "cm-pill");
    pill.setAttribute("data-tone", stateTone(agent.state));
    pill.appendChild(doc.createTextNode(stateLabel(agent.state)));
    li.appendChild(pill);

    li.addEventListener("click", () => {
      ctx.emit({ type: "agent.select", item, value: agent.id, label: agent.name || agent.id });
    });

    list.appendChild(li);
  }
  box.appendChild(list);

  return box;
}
