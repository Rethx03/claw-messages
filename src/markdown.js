import { marked } from "marked";
import Prism from "prismjs";

import { el } from "./dom.js";
import { renderCode, renderTextStream } from "./components/text.js";
import { renderImage } from "./components/output.js";

/**
 * Markdown 渲染：bot 回复天然带 Markdown，这里把它拆成本包已有的组件形态。
 *
 * 安全约定：
 * - 原始 HTML 一律当文本显示，不解析；
 * - 链接只放行 http / https / mailto，其余只显示文字；
 * - 图片只放行 http / https / data:image，其余只显示替代文字；
 * - 代码块的高亮由 Prism 负责，它自己会转义。
 *
 * 高亮只带 Prism 核心自带的语言（markup / css / clike / javascript 及其别名）。
 * 宿主要更多语言，自己 `import "prismjs/components/prism-python.js"` 即可，
 * 这里每次高亮都现读 Prism.languages。
 *
 * @typedef {import("./schema.js").Message} Message
 * @typedef {import("./schema.js").TextMessage} TextMessage
 * @typedef {import("./components/context.js").RenderContext} RenderContext
 */

/** marked 的 token 联合太碎，这里按 any 读已知字段。 @typedef {any} MdToken */

const SAFE_LINK = /^(https?:|mailto:)/i;
const SAFE_IMAGE = /^(https?:|data:image\/)/i;

/** @param {unknown} href */
function safeHref(href) {
  return typeof href === "string" && SAFE_LINK.test(href.trim()) ? href.trim() : "";
}

/** @param {unknown} src */
function safeSrc(src) {
  return typeof src === "string" && SAFE_IMAGE.test(src.trim()) ? src.trim() : "";
}

/**
 * @param {string} code
 * @param {string} [lang]
 * @returns {string} 高亮后的 HTML；不认识的语言返回空串
 */
function highlight(code, lang) {
  if (!lang) return "";
  const name = String(lang).toLowerCase();
  const languages = /** @type {Record<string, any>} */ (Prism.languages);
  const grammar = languages[name];
  if (!grammar) return "";
  try {
    return Prism.highlight(code, grammar, name);
  } catch {
    return "";
  }
}

/**
 * @param {string} text
 * @returns {MdToken[]}
 */
function lex(text) {
  try {
    return /** @type {MdToken[]} */ (marked.lexer(text));
  } catch {
    return [{ type: "paragraph", tokens: [{ type: "text", text }] }];
  }
}

/**
 * @param {HTMLElement} parent
 * @param {MdToken[]} tokens
 * @param {RenderContext} ctx
 * @param {Message} item
 */
function appendInline(parent, tokens, ctx, item) {
  const { doc } = ctx;

  for (const token of tokens) {
    switch (token.type) {
      case "text":
      case "escape":
        parent.appendChild(doc.createTextNode(token.text || ""));
        break;

      case "strong":
      case "em":
      case "del": {
        const node = el(doc, token.type === "strong" ? "strong" : token.type === "em" ? "em" : "del");
        appendInline(node, token.tokens || [{ type: "text", text: token.text || "" }], ctx, item);
        parent.appendChild(node);
        break;
      }

      case "codespan":
        parent.appendChild(el(doc, "code", "cm-md-code", token.text || ""));
        break;

      case "br":
        parent.appendChild(el(doc, "br"));
        break;

      case "link": {
        const href = safeHref(token.href);
        const children = token.tokens || [{ type: "text", text: token.text || "" }];
        if (!href) {
          appendInline(parent, children, ctx, item);
          break;
        }
        const a = el(doc, "a", "cm-md-link");
        a.href = href;
        a.setAttribute("rel", "noopener noreferrer");
        a.setAttribute("target", "_blank");
        appendInline(a, children, ctx, item);
        a.addEventListener("click", (e) => {
          e.preventDefault();
          ctx.emit({ type: "link.open", item, url: href, label: token.text || href });
        });
        parent.appendChild(a);
        break;
      }

      case "image": {
        const src = safeSrc(token.href);
        if (!src) {
          parent.appendChild(doc.createTextNode(token.text || ""));
          break;
        }
        parent.appendChild(renderImage({ kind: "image", src, caption: token.text || "" }, ctx));
        break;
      }

      case "html":
        parent.appendChild(doc.createTextNode(token.text || ""));
        break;

      default:
        parent.appendChild(doc.createTextNode(token.text || token.raw || ""));
    }
  }
}

/**
 * @param {HTMLElement} parent
 * @param {MdToken} token
 * @param {RenderContext} ctx
 * @param {Message} item
 */
function appendBlock(parent, token, ctx, item) {
  const { doc } = ctx;

  switch (token.type) {
    case "space":
    case "def":
      return;

    case "heading": {
      const node = el(doc, "div", "cm-md-h");
      node.setAttribute("data-depth", String(token.depth || 1));
      appendInline(node, token.tokens || [{ type: "text", text: token.text || "" }], ctx, item);
      parent.appendChild(node);
      return;
    }

    case "paragraph":
    case "text": {
      const node = el(doc, "div", "cm-md-p");
      appendInline(node, token.tokens || [{ type: "text", text: token.text || "" }], ctx, item);
      parent.appendChild(node);
      return;
    }

    case "list": {
      const node = el(
        doc,
        token.ordered ? "ol" : "ul",
        "cm-msg-list" + (token.ordered ? " cm-msg-list--ordered" : ""),
      );
      for (const li of token.items || []) {
        const itemNode = el(doc, "li");
        const inner = li.tokens || [{ type: "text", text: li.text || "" }];
        for (const child of inner) {
          if (child.type === "list") appendBlock(itemNode, child, ctx, item);
          else appendInline(itemNode, child.tokens || [{ type: "text", text: child.text || "" }], ctx, item);
        }
        node.appendChild(itemNode);
      }
      parent.appendChild(node);
      return;
    }

    case "code": {
      const code = token.text || "";
      parent.appendChild(
        renderCode({ kind: "code", lang: token.lang || "text", code }, ctx, (pre) => {
          const html = highlight(code, token.lang);
          if (html) pre.innerHTML = html;
          else pre.textContent = code;
        }),
      );
      return;
    }

    case "table": {
      const box = el(doc, "div", "cm-msg-table");
      const table = el(doc, "table");

      const thead = el(doc, "thead");
      const hr = el(doc, "tr");
      for (const cell of token.header || []) {
        const th = el(doc, "th");
        appendInline(th, cell.tokens || [{ type: "text", text: cell.text || "" }], ctx, item);
        hr.appendChild(th);
      }
      thead.appendChild(hr);
      table.appendChild(thead);

      const tbody = el(doc, "tbody");
      for (const row of token.rows || []) {
        const tr = el(doc, "tr");
        for (const cell of row) {
          const td = el(doc, "td");
          appendInline(td, cell.tokens || [{ type: "text", text: cell.text || "" }], ctx, item);
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);

      box.appendChild(table);
      parent.appendChild(box);
      return;
    }

    case "blockquote": {
      const node = el(doc, "blockquote", "cm-msg-quote");
      for (const child of token.tokens || []) appendBlock(node, child, ctx, item);
      parent.appendChild(node);
      return;
    }

    case "hr":
      parent.appendChild(el(doc, "hr", "cm-md-hr"));
      return;

    case "html":
      // 原始 HTML 不解析，原样当文本显示。
      parent.appendChild(el(doc, "div", "cm-md-raw", token.text || ""));
      return;

    default: {
      const node = el(doc, "div", "cm-md-p");
      appendInline(node, token.tokens || [{ type: "text", text: token.text || token.raw || "" }], ctx, item);
      parent.appendChild(node);
    }
  }
}

/**
 * 把一段 Markdown 渲染成节点。
 *
 * @param {string} text
 * @param {RenderContext} ctx
 * @param {Message} [item] 动作回调里带的消息
 * @returns {HTMLElement}
 */
export function renderMarkdown(text, ctx, item) {
  const source = String(text || "");
  const box = el(ctx.doc, "div", "cm-md");
  /** @type {Message} */
  const owner = item || { kind: "text", role: "bot", text: source };
  for (const token of lex(source)) appendBlock(box, token, ctx, owner);
  return box;
}

/**
 * 接管 text 消息的渲染：附件照常显示，正文走 Markdown。
 * 交给 createStream 的 textRenderer 用。
 *
 * @returns {(item: TextMessage, ctx: RenderContext) => HTMLElement}
 */
export function createMarkdownTextRenderer() {
  return (item, ctx) => {
    const { node, textEl } = renderTextStream(Object.assign({}, item, { text: "" }), ctx);
    textEl.className = "cm-md";
    for (const token of lex(String(item.text || ""))) appendBlock(textEl, token, ctx, item);
    return node;
  };
}
