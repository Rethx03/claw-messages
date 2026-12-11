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
import { createMarkdownTextRenderer } from "./markdown.js";

/**
 * @typedef {import("./schema.js").Message} Message
 * @typedef {import("./schema.js").TextMessage} TextMessage
 * @typedef {import("./schema.js").ThinkingMessage} ThinkingMessage
 * @typedef {import("./schema.js").Role} Role
 * @typedef {import("./schema.js").Attachment} Attachment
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
  };
}

export { validateMessage, KINDS } from "./schema.js";
export { ICONS, STATUS } from "./icons.js";
/** 纯文本渲染器：给 ctx.textRenderer 用，或 createStream({ markdown: false })。 */
export { renderText as renderPlainText };
