import { el, icon, button } from "../dom.js";

/**
 * MCP、插件和外部连接：三类入口共用一张卡。
 * 连接状态由宿主给，这里不做本地翻转——授权流程没走完之前不该假装已经连上。
 *
 * @typedef {import("../schema.js").ConnectMessage} ConnectMessage
 * @typedef {import("../schema.js").ConnectEntry} ConnectEntry
 * @typedef {import("../schema.js").ConnectState} ConnectState
 * @typedef {import("./context.js").RenderContext} RenderContext
 */

/** @type {Record<string, string>} */
const TYPE_LABELS = { mcp: "MCP", plugin: "插件", external: "外部连接" };

/** @type {Record<string, string>} */
const TYPE_ICONS = { mcp: "plug", plugin: "box", external: "web" };

/** @type {Record<string, { label: string, tone: string }>} */
const STATES = {
  connected: { label: "已连接", tone: "ok" },
  connecting: { label: "连接中", tone: "run" },
  disconnected: { label: "未连接", tone: "idle" },
  error: { label: "出错", tone: "fail" },
};

/**
 * @param {ConnectMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderConnect(item, ctx) {
  const { doc, icons } = ctx;
  const box = el(doc, "div", "cm-connect");

  const connected = item.entries.filter((e) => e.state === "connected").length;
  const head = el(doc, "div", "cm-connect-head");
  head.appendChild(icon(doc, "cm-connect-ico", icons.plug || ""));
  head.appendChild(el(doc, "span", "cm-connect-title", item.title || "连接"));
  head.appendChild(el(doc, "span", "cm-count", connected + " 已连接 / 共 " + item.entries.length));
  box.appendChild(head);

  const list = el(doc, "ul", "cm-connect-list");
  for (const entry of item.entries) {
    const state = entry.state || "disconnected";
    const st = STATES[state] || STATES.disconnected;

    const li = el(doc, "li", "cm-connect-entry");
    li.setAttribute("data-type", entry.type);
    li.setAttribute("data-state", state);

    li.appendChild(
      icon(doc, "cm-connect-entry-ico", icons[TYPE_ICONS[entry.type]] || icons.plug || ""),
    );

    const text = el(doc, "div", "cm-connect-text");
    text.appendChild(el(doc, "span", "cm-connect-name", entry.name));
    text.appendChild(el(doc, "span", "cm-connect-type", TYPE_LABELS[entry.type] || entry.type));
    if (entry.detail) text.appendChild(el(doc, "span", "cm-connect-detail", entry.detail));
    if (typeof entry.tools === "number") {
      text.appendChild(el(doc, "span", "cm-connect-tools", entry.tools + " 个工具"));
    }
    li.appendChild(text);

    const pill = el(doc, "span", "cm-pill");
    pill.setAttribute("data-tone", st.tone);
    if (state === "connecting") pill.appendChild(el(doc, "span", "cm-spin"));
    pill.appendChild(doc.createTextNode(st.label));
    li.appendChild(pill);

    // 连接中不给重复点：授权流程没走完，再点一次只会再发一轮请求。
    const connecting = state === "connecting";
    let locked = false;
    const toggle = button(
      doc,
      connecting ? "连接中…" : state === "connected" ? "断开" : "连接",
      "secondary",
      () => {
        if (connecting || locked) return;
        // 首击即锁定：宿主回写 connecting 之前连点两次也只发一条请求。
        // 宿主重绘本卡（成功、失败或超时）时解锁。
        locked = true;
        toggle.disabled = true;
        toggle.textContent = "连接中…";
        ctx.emit({
          type: "connect.toggle",
          item,
          value: entry.id,
          label: entry.name,
          text: state === "connected" ? "off" : "on",
        });
      },
      true,
    );
    toggle.disabled = connecting;
    li.appendChild(toggle);

    list.appendChild(li);
  }
  box.appendChild(list);

  return box;
}
