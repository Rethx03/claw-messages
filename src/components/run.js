import { el, icon, button } from "../dom.js";
import { CHEVRON, RUN_STATUS } from "../icons.js";
import { renderNotice } from "./output.js";

/**
 * 长任务卡：job / goal / workflow。
 *
 * 基础组合里这三类已经有工具或引擎，UI 缺的是四件事：持续输出、进度、
 * 完成通知、独立控制。这里用同一套骨架补齐，kind 只决定图标和附加区块：
 * job 带 target，goal 带 detail 与指标，workflow 带步骤。
 *
 * 骨架同时服务同步渲染与流式控制器，所以和思考块一样交出 sync：
 * 增量只改输出文本节点，状态、进度、通知和按钮在变化时重绘。
 *
 * @typedef {import("../schema.js").JobMessage} JobMessage
 * @typedef {import("../schema.js").GoalMessage} GoalMessage
 * @typedef {import("../schema.js").WorkflowMessage} WorkflowMessage
 * @typedef {import("../schema.js").RunStatus} RunStatus
 * @typedef {import("../schema.js").RunProgress} RunProgress
 * @typedef {import("../schema.js").RunNotice} RunNotice
 * @typedef {import("../schema.js").GoalMetric} GoalMetric
 * @typedef {import("../schema.js").ProgressStep} ProgressStep
 * @typedef {import("./context.js").RenderContext} RenderContext
 */

/**
 * 独立控制：按钮文案、变体、等待宿主确认时的文案，以及确认后落到的状态。
 * @type {Record<string, { label: string, variant: "primary" | "secondary" | "danger" | "ghost", pending: string, to: string }>}
 */
const CONTROLS = {
  run: { label: "立即运行", variant: "primary", pending: "启动中", to: "run" },
  pause: { label: "暂停", variant: "secondary", pending: "暂停中", to: "paused" },
  resume: { label: "继续", variant: "primary", pending: "继续中", to: "run" },
  cancel: { label: "取消", variant: "ghost", pending: "取消中", to: "idle" },
  retry: { label: "重试", variant: "secondary", pending: "重试中", to: "queued" },
};

/** kind → 图标名。 */
const KIND_ICONS = /** @type {Record<string, string>} */ ({
  job: "exec",
  goal: "target",
  workflow: "flow",
});

/**
 * 缺省按状态给控制：排队中可以立刻跑，运行中能暂停，暂停后能继续，结束后能重试。
 * 宿主可以用 controls 字段覆盖。
 *
 * @param {RunStatus} status
 * @returns {string[]}
 */
function defaultControls(status) {
  if (status === "queued") return ["run", "cancel"];
  if (status === "run") return ["pause", "cancel"];
  if (status === "paused") return ["resume", "cancel"];
  return ["retry"];
}

/**
 * @typedef {Object} RunPatch
 * @property {string} [title]
 * @property {RunStatus} [status]
 * @property {RunProgress | null} [progress]
 * @property {string} [output]
 * @property {RunNotice | null} [notice]
 * @property {string[] | null} [controls]
 * @property {string[]} [meta]
 * @property {boolean} [open]
 * @property {string} [target]
 * @property {string} [detail]
 * @property {GoalMetric[]} [metrics]
 * @property {ProgressStep[]} [steps]
 */

/**
 * 搭一张长任务卡，并交出同步函数。
 *
 * 控制按钮点了不会立刻结算：先进入等待（胶囊换成「暂停中」、按钮收起），
 * 宿主确认后才落到目标状态，失败时 reject() 恢复按钮。
 *
 * @param {JobMessage | GoalMessage | WorkflowMessage} item
 * @param {RenderContext} ctx
 * @param {{ streaming?: boolean }} [options]
 * @returns {{
 *   node: HTMLElement,
 *   outputEl: HTMLElement | null,
 *   sync: (patch: RunPatch) => void,
 *   confirm: (requestId?: string) => string,
 *   reject: (requestId?: string) => string,
 * }}
 */
export function buildRun(item, ctx, options = {}) {
  const { doc, icons } = ctx;
  const src = /** @type {any} */ (item);
  const kind = String(src.kind);
  const streaming = Boolean(options.streaming);
  const hasBody = streaming || Boolean(src.output);

  /** @type {any} */
  const state = {
    title: src.title || "",
    status: src.status || "run",
    progress: src.progress || null,
    output: src.output || "",
    notice: src.notice || null,
    controls: src.controls || null,
    meta: src.meta || [],
    open: src.open === true,
    target: src.target || "",
    detail: src.detail || "",
    metrics: src.metrics || [],
    steps: src.steps || [],
  };

  const box = el(doc, "div", "cm-run");
  box.setAttribute("data-kind", kind);

  const head = el(doc, hasBody ? "button" : "div", "cm-run-head");
  if (hasBody) /** @type {HTMLButtonElement} */ (head).type = "button";
  head.appendChild(icon(doc, "cm-run-ico", icons[KIND_ICONS[kind]] || icons.exec || ""));
  const titleEl = el(doc, "span", "cm-run-title");
  const subEl = el(doc, "span", "cm-run-sub");
  const pill = el(doc, "span", "cm-pill");
  head.appendChild(titleEl);
  head.appendChild(subEl);
  head.appendChild(pill);
  if (hasBody) head.appendChild(icon(doc, "cm-run-chev", CHEVRON));
  box.appendChild(head);

  const progress = el(doc, "div", "cm-run-progress");
  const track = el(doc, "div", "cm-run-bar");
  const fill = el(doc, "i");
  track.appendChild(fill);
  const progressLabel = el(doc, "span", "cm-run-progress-label");
  progress.appendChild(track);
  progress.appendChild(progressLabel);
  box.appendChild(progress);

  const extra = el(doc, "div", "cm-run-extra");
  box.appendChild(extra);

  /** @type {HTMLElement | null} */
  let outputEl = null;
  if (hasBody) {
    // 与工具卡同一套三层结构：body 做高度动画，clip 裁剪，输出自己带内边距。
    const body = el(doc, "div", "cm-run-body");
    const clip = el(doc, "div", "cm-run-body-clip");
    outputEl = el(doc, "pre", "cm-run-output");
    clip.appendChild(outputEl);
    body.appendChild(clip);
    box.appendChild(body);
  }

  const noticeBox = el(doc, "div", "cm-run-notice");
  box.appendChild(noticeBox);

  const meta = el(doc, "div", "cm-run-meta");
  box.appendChild(meta);

  const controls = el(doc, "div", "cm-run-controls");
  box.appendChild(controls);

  // 上次画过的键：值没变就不动 DOM。流式期间每个增量都会走 apply()，
  // 不做这道判断的话按钮、胶囊和通知会被反复重建，衔接处就会闪。
  /** @type {string | null} */
  let pillKey = null;
  /** @type {string | null} */
  let progressKey = null;
  /** @type {string | null} */
  let extraKey = null;
  /** @type {string | null} */
  let noticeKey = null;
  /** @type {string | null} */
  let metaKey = null;
  /** @type {string | null} */
  let controlsKey = null;

  /**
   * 点了控制、还没被宿主确认的那一次。
   * 确认前不改状态也不结算：宿主回写点击前的状态只是还没处理，不该让卡片跳回去。
   * id 用来对账：迟到的旧回执不能结算后一次点击。
   * @type {{ id: string, name: string, from: string, to: string } | null}
   */
  let pending = null;
  let seq = 0;

  function paintPill() {
    const key = pending ? "pending:" + pending.name : state.status;
    if (key === pillKey) return;
    pillKey = key;

    pill.textContent = "";
    if (pending) {
      // 等待确认：胶囊换成「暂停中」并转圈。
      pill.setAttribute("data-tone", "ask");
      pill.appendChild(el(doc, "span", "cm-spin"));
      pill.appendChild(doc.createTextNode((CONTROLS[pending.name] || {}).pending || "处理中"));
      return;
    }

    const st = RUN_STATUS[state.status] || RUN_STATUS.run;
    pill.setAttribute("data-tone", st.tone);
    if (state.status === "run") pill.appendChild(el(doc, "span", "cm-spin"));
    pill.appendChild(doc.createTextNode(st.label));
  }

  function paintProgress() {
    const p = state.progress;
    const key = p ? [p.value, p.max, p.label].join("\u0000") : "";
    if (key === progressKey) return;
    progressKey = key;

    progress.hidden = !p;
    if (!p) return;
    const max = typeof p.max === "number" && p.max > 0 ? p.max : 100;
    const ratio = Math.max(0, Math.min(1, p.value / max));
    fill.style.width = Math.round(ratio * 100) + "%";
    progressLabel.textContent = p.label || p.value + " / " + max;
  }

  function paintExtra() {
    const key = JSON.stringify([state.metrics, state.steps]);
    if (key === extraKey) return;
    extraKey = key;

    extra.textContent = "";
    extra.hidden = !(state.metrics.length || state.steps.length);
    if (extra.hidden) return;

    if (state.metrics.length) {
      const list = el(doc, "ul", "cm-run-metrics");
      for (const m of state.metrics) {
        const li = el(doc, "li", "cm-run-metric");
        li.setAttribute("data-state", m.state || "todo");
        li.appendChild(el(doc, "span", "cm-run-metric-label", m.label));
        li.appendChild(el(doc, "span", "cm-run-metric-value", m.value));
        list.appendChild(li);
      }
      extra.appendChild(list);
    }

    if (state.steps.length) {
      const list = el(doc, "ol", "cm-run-steps");
      for (const step of state.steps) {
        const li = el(doc, "li", "cm-run-step");
        li.setAttribute("data-state", step.state);
        if (step.state === "run") {
          const dot = el(doc, "span", "cm-dot");
          dot.appendChild(el(doc, "span", "cm-spin"));
          li.appendChild(dot);
        } else {
          const name =
            step.state === "done" ? icons.check : step.state === "fail" ? icons.alert : icons.clock;
          li.appendChild(icon(doc, "cm-dot", name));
        }
        li.appendChild(el(doc, "span", null, step.text));
        list.appendChild(li);
      }
      extra.appendChild(list);
    }
  }

  function paintNotice() {
    const key = JSON.stringify(state.notice || null);
    if (key === noticeKey) return;
    noticeKey = key;

    noticeBox.textContent = "";
    noticeBox.hidden = !state.notice;
    if (!state.notice) return;
    // 通知复用异常提示的样式，动作改挂到本卡的 kind 上，宿主好区分来源。
    const scoped = Object.assign({}, ctx, {
      emit: (/** @type {any} */ action) =>
        ctx.emit(Object.assign({}, action, { type: kind + ".action", item })),
    });
    noticeBox.appendChild(
      renderNotice(
        {
          kind: "notice",
          title: state.notice.title,
          detail: state.notice.detail,
          tone: state.notice.tone,
          actions: state.notice.actions,
        },
        scoped,
      ),
    );
  }

  function paintMeta() {
    const key = state.meta.join("\u0000");
    if (key === metaKey) return;
    metaKey = key;

    meta.textContent = "";
    meta.hidden = !state.meta.length;
    for (const m of state.meta) meta.appendChild(el(doc, "span", "cm-run-meta-item", m));
  }

  function paintControls() {
    // 等确认期间收起按钮：既不会重复点，失败时也好恢复。
    const names = pending ? [] : state.controls || defaultControls(state.status);
    const key = state.status + "\u0000" + names.join("\u0000");
    if (key === controlsKey) return;
    controlsKey = key;

    controls.textContent = "";
    for (const name of names) {
      const ctl = CONTROLS[name];
      if (!ctl) continue;
      controls.appendChild(
        button(doc, ctl.label, ctl.variant, () => control(name), true),
      );
    }
    controls.hidden = !controls.children.length;
  }

  function apply() {
    box.setAttribute("data-status", state.status);
    box.setAttribute("data-open", String(state.open));
    if (hasBody) head.setAttribute("aria-expanded", String(state.open));
    if (titleEl.textContent !== state.title) titleEl.textContent = state.title;
    const sub = kind === "job" ? state.target : kind === "goal" ? state.detail : "";
    if (subEl.textContent !== sub) subEl.textContent = sub;
    paintPill();
    paintProgress();
    paintExtra();
    if (outputEl && outputEl.textContent !== state.output) outputEl.textContent = state.output;
    paintNotice();
    paintMeta();
    paintControls();
  }

  /**
   * 点了控制按钮：先进入等待态（胶囊换成「暂停中」、按钮收起），再把动作抛给宿主。
   * 顺序不能反：宿主可能在 onAction 里同步确认、拒绝或回写状态，那时等待态必须已经在。
   *
   * @param {string} name
   */
  function control(name) {
    if (pending) return;
    const ctl = CONTROLS[name];
    seq += 1;
    const op = {
      id: kind + "-" + seq,
      name,
      from: state.status,
      to: ctl ? ctl.to : state.status,
    };
    pending = op;
    apply();
    ctx.emit({
      type: kind + ".control",
      item,
      value: name,
      label: ctl ? ctl.label : name,
      requestId: op.id,
    });
  }

  /**
   * 宿主确认这次控制：结算成目标状态。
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
   * 宿主拒绝这次控制：恢复点击前的状态和按钮。同样只认当前这次操作。
   *
   * @param {string} [requestId]
   */
  function reject(requestId) {
    if (!pending || (requestId !== undefined && requestId !== pending.id)) return state.status;
    pending = null;
    apply();
    return state.status;
  }

  /** @param {RunPatch} patch */
  function sync(patch) {
    if (patch.title !== undefined) state.title = patch.title;
    if (patch.status !== undefined) {
      // 宿主回写点击前的状态只说明还没处理，保持等待；给了别的状态才算结算。
      if (!pending || patch.status !== pending.from) {
        pending = null;
        state.status = patch.status;
      }
    }
    if (patch.progress !== undefined) state.progress = patch.progress;
    if (patch.output !== undefined) state.output = patch.output;
    if (patch.notice !== undefined) state.notice = patch.notice;
    if (patch.controls !== undefined) state.controls = patch.controls;
    if (patch.meta !== undefined) state.meta = patch.meta;
    if (patch.open !== undefined) state.open = patch.open;
    if (patch.target !== undefined) state.target = patch.target;
    if (patch.detail !== undefined) state.detail = patch.detail;
    if (patch.metrics !== undefined) state.metrics = patch.metrics;
    if (patch.steps !== undefined) state.steps = patch.steps;
    apply();
  }

  apply();

  if (hasBody) {
    head.addEventListener("click", () => {
      state.open = !state.open;
      apply();
      ctx.emit({ type: kind + ".toggle", item, value: state.open ? "open" : "closed" });
    });
  }

  return { node: box, outputEl, sync, confirm, reject };
}

/**
 * @param {JobMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderJob(item, ctx) {
  return buildRun(item, ctx).node;
}

/**
 * @param {GoalMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderGoal(item, ctx) {
  return buildRun(item, ctx).node;
}

/**
 * @param {WorkflowMessage} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderWorkflow(item, ctx) {
  return buildRun(item, ctx).node;
}
