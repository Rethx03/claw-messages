import { el, icon, button } from "../dom.js";
import { STATUS } from "../icons.js";

/**
 * Computer use 状态卡：模型正在操作你的电脑时显示的那一条状态。
 *
 * 这里不画屏幕、不列操作——那是宿主录屏和日志的事。卡片只回答三个问题：
 * 现在是不是正在 computer use 中、在操作什么、还能不能停。
 *
 * 状态就地更新（sync），不整张重绘：跑着的三个点、状态胶囊和说明文字
 * 都只在自己变化时改，衔接处不会闪。
 *
 * 「停止」点了不会立刻结算：先显示「停止中」并收起按钮，等宿主确认；
 * 宿主回写点击前的状态只是还没处理，不会让卡片跳回去。失败时 reject() 恢复按钮。
 *
 * @typedef {import("../schema.js").ComputerMessage} ComputerMessage
 * @typedef {import("../schema.js").ToolStatus} ToolStatus
 * @typedef {import("./context.js").RenderContext} RenderContext
 */

/**
 * @typedef {Object} ComputerPatch
 * @property {string} [title]
 * @property {string} [app]
 * @property {ToolStatus} [status]
 * @property {string} [note]
 * @property {string[]} [meta]
 */

/**
 * @param {ComputerMessage} item
 * @param {RenderContext} ctx
 * @returns {{
 *   node: HTMLElement,
 *   sync: (patch: ComputerPatch) => void,
 *   confirm: (requestId?: string) => string,
 *   reject: (requestId?: string) => string,
 * }}
 */
export function buildComputer(item, ctx) {
  const { doc, icons } = ctx;

  const state = {
    title: item.title || "正在操作电脑",
    app: item.app || "",
    status: item.status || "run",
    note: item.note || "",
    meta: item.meta || [],
  };

  const box = el(doc, "div", "cm-computer");
  const head = el(doc, "div", "cm-computer-head");

  // 进行中用三个点，停下来换成结果图标。
  const dots = el(doc, "span", "cm-computer-dots");
  dots.appendChild(el(doc, "i"));
  dots.appendChild(el(doc, "i"));
  dots.appendChild(el(doc, "i"));
  head.appendChild(dots);

  const ico = icon(doc, "cm-computer-ico", "");
  head.appendChild(ico);

  const titleEl = el(doc, "span", "cm-computer-title");
  const appEl = el(doc, "span", "cm-computer-app");
  const pill = el(doc, "span", "cm-pill");
  head.appendChild(titleEl);
  head.appendChild(appEl);
  head.appendChild(pill);
  box.appendChild(head);

  const noteEl = el(doc, "div", "cm-computer-note");
  box.appendChild(noteEl);

  const meta = el(doc, "div", "cm-computer-meta");
  box.appendChild(meta);

  const controls = el(doc, "div", "cm-computer-controls");
  box.appendChild(controls);

  // 上次画过的键：值没变就不动 DOM。
  let statusKey = "";
  let metaKey = "";
  let controlsKey = "";

  /**
   * 点了停止、还没被宿主确认的那一次。
   * 确认前不改状态：宿主回写点击前的状态只是还没处理，不该让卡片跳回去。
   * id 用来对账：迟到的旧回执不能结算后一次点击。
   * @type {{ id: string, from: ToolStatus, to: ToolStatus } | null}
   */
  let pending = null;
  let seq = 0;

  function paintStatus() {
    const key = pending ? "pending" : state.status;
    if (key === statusKey) return;
    statusKey = key;

    const st = STATUS[state.status] || STATUS.run;
    box.setAttribute("data-status", state.status);

    const running = state.status === "run";
    dots.hidden = !running;
    ico.hidden = running;
    const name =
      state.status === "ok"
        ? icons.check
        : state.status === "fail"
          ? icons.alert
          : state.status === "ask"
            ? icons.clock
            : icons.stop;
    ico.innerHTML = name || "";

    pill.textContent = "";
    if (pending) {
      // 等宿主确认：胶囊换成「停止中」并转圈。
      pill.setAttribute("data-tone", "ask");
      pill.appendChild(el(doc, "span", "cm-spin"));
      pill.appendChild(doc.createTextNode("停止中"));
      return;
    }
    pill.setAttribute("data-tone", st.tone);
    pill.appendChild(doc.createTextNode(st.label));
  }

  function paintMeta() {
    const key = state.meta.join("\u0000");
    if (key === metaKey) return;
    metaKey = key;

    meta.textContent = "";
    meta.hidden = !state.meta.length;
    for (const m of state.meta) meta.appendChild(el(doc, "span", "cm-computer-meta-item", m));
  }

  function paintControls() {
    const key = pending ? "pending" : state.status;
    if (key === controlsKey) return;
    controlsKey = key;

    controls.textContent = "";
    // 只有还在操作（或等你确认）时才给停止；等确认期间收起按钮。
    if (pending || (state.status !== "run" && state.status !== "ask")) {
      controls.hidden = true;
      return;
    }
    controls.hidden = false;
    controls.appendChild(
      button(
        doc,
        "停止",
        "danger",
        () => {
          if (pending) return;
          seq += 1;
          const op = { id: "computer-" + seq, from: state.status, to: /** @type {ToolStatus} */ ("idle") };
          // 先进入等待态再发事件：宿主可能在 onAction 里同步确认或拒绝。
          pending = op;
          apply();
          ctx.emit({ type: "computer.stop", item, requestId: op.id });
        },
        true,
      ),
    );
  }

  function apply() {
    if (titleEl.textContent !== state.title) titleEl.textContent = state.title;
    if (appEl.textContent !== state.app) appEl.textContent = state.app;
    if (noteEl.textContent !== state.note) noteEl.textContent = state.note;
    noteEl.hidden = !state.note;
    paintStatus();
    paintMeta();
    paintControls();
  }

  /**
   * 宿主确认这次停止：结算成已取消。
   * 只有 requestId 对得上当前这次操作才结算，迟到的旧回执不会误结算后一次点击。
   *
   * @param {string} [requestId]
   */
  function confirm(requestId) {
    if (!pending || (requestId !== undefined && requestId !== pending.id)) return state.status;
    state.status = pending.to;
    pending = null;
    apply();
    return state.status;
  }

  /**
   * 宿主拒绝这次停止：恢复点击前的状态和按钮。同样只认当前这次操作。
   *
   * @param {string} [requestId]
   */
  function reject(requestId) {
    if (!pending || (requestId !== undefined && requestId !== pending.id)) return state.status;
    pending = null;
    apply();
    return state.status;
  }

  /** @param {ComputerPatch} patch */
  function sync(patch) {
    if (patch.title !== undefined) state.title = patch.title;
    if (patch.app !== undefined) state.app = patch.app;
    if (patch.status !== undefined) {
      // 宿主回写点击前的状态只说明还没处理，保持等待；给了别的状态才算结算。
      if (!pending || patch.status !== pending.from) {
        pending = null;
        state.status = patch.status;
      }
    }
    if (patch.note !== undefined) state.note = patch.note;
    if (patch.meta !== undefined) state.meta = patch.meta;
    apply();
  }

  apply();

  return { node: box, sync, confirm, reject };
}

/**
 * @param {ComputerMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderComputer(item, ctx) {
  return buildComputer(item, ctx).node;
}
