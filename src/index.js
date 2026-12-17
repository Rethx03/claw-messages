import { el } from "./dom.js";
import { ICONS } from "./icons.js";
import { validateMessage } from "./schema.js";
import {
  renderText,
  renderTextStream,
  renderCode,
  renderBulletList,
  renderTable,
  renderQuote,
} from "./components/text.js";
import { renderTool } from "./components/tool.js";
import { renderAsk, renderChoice, renderPlan } from "./components/ask.js";
import { buildThinking, renderThinking, renderProgress, renderSummary } from "./components/process.js";
import { renderImage, renderArtifact, renderMemory, renderNotice } from "./components/output.js";
import { renderAgents } from "./components/agents.js";
import { buildRun, renderJob, renderGoal, renderWorkflow } from "./components/run.js";
import { buildComputer, renderComputer } from "./components/computer.js";
import { renderSchedule } from "./components/schedule.js";
import { renderDispatch } from "./components/dispatch.js";
import { renderQa } from "./components/interact.js";
import { renderSlash } from "./components/slash.js";
import { renderDelivery } from "./components/delivery.js";
import { renderConnect } from "./components/connect.js";
import { createMarkdownTextRenderer } from "./markdown.js";

/**
 * @typedef {import("./schema.js").Message} Message
 * @typedef {import("./schema.js").TextMessage} TextMessage
 * @typedef {import("./schema.js").ThinkingMessage} ThinkingMessage
 * @typedef {import("./schema.js").Role} Role
 * @typedef {import("./schema.js").Attachment} Attachment
 * @typedef {import("./schema.js").RunStatus} RunStatus
 * @typedef {import("./schema.js").RunProgress} RunProgress
 * @typedef {import("./schema.js").ToolStatus} ToolStatus
 * @typedef {import("./components/context.js").Action} Action
 * @typedef {import("./components/context.js").RenderContext} RenderContext
 */

/**
 * kind → 渲染函数。
 * text 不在这里：它默认走 Markdown，宿主可以用 ctx.textRenderer 换掉。
 * @type {Record<string, (item: any, ctx: RenderContext) => HTMLElement>}
 */
const RENDERERS = {
  code: renderCode,
  list: renderBulletList,
  table: renderTable,
  quote: renderQuote,
  tool: renderTool,
  ask: renderAsk,
  choice: renderChoice,
  plan: renderPlan,
  thinking: renderThinking,
  progress: renderProgress,
  summary: renderSummary,
  image: renderImage,
  artifact: renderArtifact,
  memory: renderMemory,
  notice: renderNotice,
  agents: renderAgents,
  job: renderJob,
  goal: renderGoal,
  workflow: renderWorkflow,
  computer: renderComputer,
  schedule: renderSchedule,
  dispatch: renderDispatch,
  qa: renderQa,
  slash: renderSlash,
  delivery: renderDelivery,
  connect: renderConnect,
};

/** text 消息的默认渲染器：bot 回复天然带 Markdown。 */
const DEFAULT_TEXT_RENDERER = createMarkdownTextRenderer();

/**
 * 渲染不了的场合统一给一块占位，而不是让整条流消失。
 *
 * @param {RenderContext} ctx
 * @param {string} detail
 * @returns {HTMLElement}
 */
function placeholder(ctx, detail) {
  const box = el(ctx.doc, "div", "cm-notice");
  box.setAttribute("data-tone", "warn");
  const text = el(ctx.doc, "div", "cm-notice-text");
  text.appendChild(el(ctx.doc, "div", "cm-notice-title", "无法显示这条消息"));
  text.appendChild(el(ctx.doc, "div", "cm-notice-detail", detail));
  box.appendChild(text);
  return box;
}

/**
 * @param {Message} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
function renderWith(item, ctx) {
  /** @type {string} */
  let detail = "";

  try {
    const check = validateMessage(item);
    const kind = item && typeof item === "object" ? String(/** @type {any} */ (item).kind) : "";
    const renderer =
      kind === "text" ? ctx.textRenderer || DEFAULT_TEXT_RENDERER : RENDERERS[kind];

    if (check.ok && renderer) {
      // 走到这里 kind 已经确定是 text，渲染器的入参按 Message 统一处理。
      const run = /** @type {(item: any, ctx: RenderContext) => HTMLElement} */ (renderer);
      return run(item, ctx);
    }
    detail = check.errors.join("；") || "未知的 kind：" + String(item && /** @type {any} */ (item).kind);
  } catch (error) {
    // 校验阶段读字段也可能抛错（getter、代理对象），同样不能让它掀掉整条流。
    detail = "渲染失败：" + (error instanceof Error ? error.message : String(error));
  }

  return placeholder(ctx, detail);
}

/**
 * 渲染一条消息。text 默认按 Markdown 渲染，ctx.textRenderer 可以换掉
 * （例如用 renderPlainText 回到纯文本）。
 * 校验不过、kind 未知或渲染抛错时都渲染成一块占位，而不是抛错——
 * 一条坏消息不该让整个对话流消失。
 *
 * @param {Message} item
 * @param {RenderContext} ctx
 * @returns {HTMLElement}
 */
export function renderMessage(item, ctx) {
  return renderWith(item, ctx);
}

/**
 * 流式文本控制器：增量写入，不整段重绘。
 * 流式阶段始终是纯文本（快），finish 时按当前文本渲染器重绘一次，
 * 所以 node 用 getter，始终指向最新节点。
 *
 * @typedef {Object} TextStream
 * @property {HTMLElement} node 当前节点（finish 重绘后会变）
 * @property {(delta: string) => void} push 追加一段增量
 * @property {(text: string) => void} set 整体替换
 * @property {() => string} text 当前文本
 * @property {(patch?: Partial<TextMessage>) => TextMessage} finish 合并收尾字段、重绘并返回最终消息
 */

/**
 * 流式思考控制器。
 *
 * @typedef {Object} ThinkingStream
 * @property {HTMLElement} node
 * @property {(delta: string) => void} push
 * @property {(text: string) => void} set
 * @property {() => string} text
 * @property {(patch?: Partial<ThinkingMessage>) => ThinkingMessage} finish 缺省标记为已结束
 */

/**
 * 流式长任务控制器（job / goal / workflow 共用）：
 * 持续输出、进度和完成通知都能增量更新，不必整段重绘。
 *
 * @typedef {Object} RunStream
 * @property {HTMLElement} node
 * @property {(delta: string) => void} push 追加一段输出增量
 * @property {(text: string) => void} setOutput 整体替换输出
 * @property {() => string} output 当前输出
 * @property {(progress: RunProgress | null) => void} progress 更新进度，传 null 收掉进度条
 * @property {(status: RunStatus) => void} status 更新状态
 * @property {(patch?: Record<string, any>) => any} update 中途改字段（指标、步骤这类结构化字段），节点不变
 * @property {(patch?: Record<string, any>) => any} finish 合并收尾字段并返回最终消息
 * @property {(requestId?: string) => any} confirm 确认点击的控制：结算成目标状态
 * @property {(requestId?: string) => any} reject 拒绝这次控制：恢复点击前的状态和按钮
 */

/**
 * @typedef {Object} RunBeginOptions
 * @property {string} title 必填：收尾的消息要能过校验、存下来回放
 * @property {string} [target]
 * @property {string} [detail]
 * @property {RunStatus} [status] 缺省 run
 * @property {string} [output]
 * @property {RunProgress} [progress]
 * @property {string[]} [meta]
 * @property {boolean} [open]
 */

/**
 * computer use 状态控制器：状态和说明就地更新，不重绘整张卡。
 *
 * @typedef {Object} ComputerStream
 * @property {HTMLElement} node
 * @property {(status: ToolStatus) => void} status 更新状态
 * @property {(text: string) => void} note 更新当前在做什么
 * @property {(patch?: Record<string, any>) => any} update 中途改字段，节点不变
 * @property {(patch?: Record<string, any>) => any} finish 合并收尾字段并返回最终消息
 * @property {(requestId?: string) => any} confirm 确认这次停止：结算成已取消
 * @property {(requestId?: string) => any} reject 拒绝这次停止：恢复点击前的状态和按钮
 */

/**
 * 创建一个消息流。
 *
 * @param {HTMLElement} container 宿主给的空容器
 * @param {Object} [options]
 * @param {"light" | "dark"} [options.theme] 默认 dark
 * @param {(action: Action) => void} [options.onAction] 所有按钮动作都会走这里
 * @param {Record<string, string>} [options.icons] 覆盖或新增图标
 * @param {boolean} [options.markdown] 默认 true；false 时 text 按纯文本渲染
 * @param {(item: TextMessage, ctx: RenderContext) => HTMLElement} [options.textRenderer] 完全接管 text 消息的渲染
 * @returns {{
 *   render: (messages: Message[]) => void,
 *   append: (message: Message) => HTMLElement,
 *   update: (node: HTMLElement, message: Message) => HTMLElement,
 *   remove: (node: HTMLElement) => void,
 *   clear: () => void,
 *   destroy: () => void,
 *   beginText: (options?: { role?: Role, text?: string, atts?: Attachment[] }) => TextStream,
 *   beginThinking: (options?: { text?: string, label?: string, open?: boolean }) => ThinkingStream,
 *   beginJob: (options: RunBeginOptions) => RunStream,
 *   beginGoal: (options: RunBeginOptions) => RunStream,
 *   beginWorkflow: (options: RunBeginOptions) => RunStream,
 *   beginComputer: (options?: { title?: string, app?: string, status?: ToolStatus, note?: string, meta?: string[] }) => ComputerStream,
 * }}
 */
export function createStream(container, options = {}) {
  const doc = container.ownerDocument;
  const emit = options.onAction || (() => {});

  container.classList.add("cm-root", "cm-stream");
  if (!container.hasAttribute("data-theme")) {
    container.setAttribute("data-theme", options.theme || "dark");
  }

  /** @type {RenderContext} */
  const ctx = {
    doc,
    icons: Object.assign({}, ICONS, options.icons || {}),
    emit,
  };

  // text 默认走 Markdown；markdown: false 回到纯文本，textRenderer 可以完全接管。
  const plainText = !options.textRenderer && options.markdown === false;
  if (options.textRenderer) ctx.textRenderer = options.textRenderer;
  else if (plainText) ctx.textRenderer = renderText;

  /**
   * 就地替换一条消息的渲染，返回新节点。
   * @param {HTMLElement} node
   * @param {Message} message
   * @returns {HTMLElement}
   */
  function update(node, message) {
    const next = renderWith(message, ctx);
    if (node.parentNode === container) container.replaceChild(next, node);
    return next;
  }

  /**
   * 开一条长任务流：job / goal / workflow 共用一套控制器。
   *
   * title 必填：finish() 返回的消息要能过 validateMessage，存下来才能回放。
   *
   * @param {"job" | "goal" | "workflow"} kind
   * @param {Partial<RunBeginOptions>} [beginOptions]
   * @returns {RunStream}
   */
  function beginRun(kind, beginOptions = {}) {
    const title = typeof beginOptions.title === "string" ? beginOptions.title.trim() : "";
    if (!title) {
      const name = { job: "beginJob", goal: "beginGoal", workflow: "beginWorkflow" }[kind];
      throw new TypeError(name + " 需要 title：收尾的消息要能过校验、存下来回放。");
    }

    /** @type {any} */
    const message = Object.assign({ kind, status: "run" }, beginOptions, { title });
    const built = buildRun(message, ctx, { streaming: true });
    container.appendChild(built.node);

    /**
     * 合并字段并同步到卡片，节点不变。
     * @param {Record<string, any>} [patch]
     */
    function merge(patch) {
      if (patch) Object.assign(message, patch);
      built.sync(message);
      return message;
    }

    return {
      node: built.node,
      push(delta) {
        message.output = (message.output || "") + String(delta);
        built.sync({ output: message.output });
      },
      setOutput(text) {
        message.output = String(text);
        built.sync({ output: message.output });
      },
      output() {
        return message.output || "";
      },
      progress(next) {
        message.progress = next;
        built.sync({ progress: next });
      },
      status(next) {
        message.status = next;
        built.sync({ status: next });
      },
      update: merge,
      finish: merge,
      confirm(requestId) {
        message.status = built.confirm(requestId);
        return message;
      },
      reject(requestId) {
        message.status = built.reject(requestId);
        return message;
      },
    };
  }

  /**
   * 开一条 computer use 状态：状态和说明就地更新，不重绘整张卡。
   *
   * @param {{ title?: string, app?: string, status?: ToolStatus, note?: string, meta?: string[] }} [beginOptions]
   * @returns {ComputerStream}
   */
  function beginComputer(beginOptions = {}) {
    /** @type {any} */
    const message = Object.assign(
      { kind: "computer", title: "正在操作电脑", status: "run" },
      beginOptions,
    );
    const built = buildComputer(message, ctx);
    container.appendChild(built.node);

    /**
     * @param {Record<string, any>} [patch]
     */
    function merge(patch) {
      if (patch) Object.assign(message, patch);
      built.sync(message);
      return message;
    }

    return {
      node: built.node,
      status(next) {
        message.status = next;
        built.sync({ status: next });
      },
      note(text) {
        message.note = String(text);
        built.sync({ note: message.note });
      },
      update: merge,
      finish: merge,
      confirm(requestId) {
        message.status = built.confirm(requestId);
        return message;
      },
      reject(requestId) {
        message.status = built.reject(requestId);
        return message;
      },
    };
  }

  return {
    /** 整段重绘。 */
    render(messages) {
      container.textContent = "";
      for (const m of messages) container.appendChild(renderWith(m, ctx));
    },

    /** 追加一条，返回它的节点（方便宿主滚动定位）。 */
    append(message) {
      const node = renderWith(message, ctx);
      container.appendChild(node);
      return node;
    },

    update,

    /** 移除一条已经渲染的消息。 */
    remove(node) {
      if (node.parentNode === container) container.removeChild(node);
    },

    clear() {
      container.textContent = "";
    },

    /** 还原容器上由本包加的类和属性。 */
    destroy() {
      container.textContent = "";
      container.classList.remove("cm-root", "cm-stream");
    },

    /**
     * 开一条流式文本。增量只改文本节点，不会重排整条流；
     * finish 时按当前文本渲染器重绘（默认 Markdown）。
     */
    beginText(beginOptions = {}) {
      /** @type {TextMessage} */
      const message = {
        kind: "text",
        role: beginOptions.role || "bot",
        text: beginOptions.text || "",
      };
      if (beginOptions.atts) message.atts = beginOptions.atts;

      const { node, textEl } = renderTextStream(message, ctx);
      container.appendChild(node);
      let current = node;

      return {
        get node() {
          return current;
        },
        push(delta) {
          textEl.textContent += String(delta);
          message.text = textEl.textContent;
        },
        set(text) {
          textEl.textContent = String(text);
          message.text = textEl.textContent;
        },
        text() {
          return message.text || "";
        },
        finish(patch) {
          if (patch) Object.assign(message, patch);
          if (plainText) {
            if (patch && patch.text !== undefined) textEl.textContent = String(patch.text);
          } else {
            current = update(current, message);
          }
          return message;
        },
      };
    },

    /** 开一条流式思考。finish 缺省标记为已结束。 */
    beginThinking(beginOptions = {}) {
      /** @type {ThinkingMessage} */
      const message = { kind: "thinking" };
      if (beginOptions.text !== undefined) message.text = beginOptions.text;
      if (beginOptions.label !== undefined) message.label = beginOptions.label;
      if (beginOptions.open !== undefined) message.open = beginOptions.open;

      const built = buildThinking(message, ctx, { streaming: true });
      container.appendChild(built.node);

      return {
        node: built.node,
        push(delta) {
          message.text = (message.text || "") + String(delta);
          built.sync({ text: message.text });
        },
        set(text) {
          message.text = String(text);
          built.sync({ text: message.text });
        },
        text() {
          return message.text || "";
        },
        finish(patch) {
          const next = Object.assign({ done: true }, patch || {});
          Object.assign(message, next);
          built.sync(next);
          return message;
        },
      };
    },

    /** 开一条长任务：持续输出、进度、完成通知都能增量更新。 */
    beginJob(beginOptions) {
      return beginRun("job", beginOptions);
    },

    beginGoal(beginOptions) {
      return beginRun("goal", beginOptions);
    },

    beginWorkflow(beginOptions) {
      return beginRun("workflow", beginOptions);
    },

    /** 开一条 computer use 状态：状态和说明就地更新。 */
    beginComputer(beginOptions) {
      return beginComputer(beginOptions);
    },
  };
}

export { validateMessage, KINDS } from "./schema.js";
export { ICONS, STATUS, RUN_STATUS } from "./icons.js";
/** 纯文本渲染器：给 ctx.textRenderer 用，或 createStream({ markdown: false })。 */
export { renderText as renderPlainText };
