import test from "node:test";
import assert from "node:assert/strict";
import { createStream } from "../src/index.js";
import { renderMarkdown, createMarkdownTextRenderer } from "../src/markdown.js";
import { ICONS } from "../src/icons.js";
import { createContainer, findAll, fire } from "./fake-dom.mjs";

/** @param {any} container */
function ctxFor(container, onAction) {
  return {
    doc: container.ownerDocument,
    icons: ICONS,
    emit: onAction || (() => {}),
  };
}

/** 假 DOM 没有 querySelector，按标签名收集。 */
function findByTag(node, tag, out = []) {
  if (node && String(node.tagName).toUpperCase() === tag.toUpperCase()) out.push(node);
  for (const child of (node && node.children) || []) findByTag(child, tag, out);
  return out;
}

test("段落里的强调、行内代码和链接都出元素", () => {
  const container = createContainer();
  const node = renderMarkdown("段落 **粗** *斜* 与 `code`。", ctxFor(container));

  assert.equal(findAll(node, "cm-md-p").length, 1);
  assert.equal(findByTag(node, "strong").length, 1);
  assert.equal(findByTag(node, "em").length, 1);
  assert.equal(findAll(node, "cm-md-code").length, 1);
  assert.match(node.textContent, /段落 粗 斜 与 code。/);
});

test("标题、列表、表格、引用、分割线都有对应形态", () => {
  const container = createContainer();
  const node = renderMarkdown(
    "## 小标题\n\n- 一\n- 二\n\n1. 先\n2. 后\n\n| 文件 | 改动 |\n| - | - |\n| README.md | 3 处 |\n\n> 引用\n\n---",
    ctxFor(container),
  );

  assert.equal(findAll(node, "cm-md-h").length, 1);
  assert.equal(findAll(node, "cm-md-h")[0].getAttribute("data-depth"), "2");
  assert.equal(findAll(node, "cm-msg-list").length, 2);
  assert.equal(findAll(node, "cm-msg-table").length, 1);
  assert.equal(findByTag(node, "td").length, 2);
  assert.equal(findAll(node, "cm-msg-quote").length, 1);
  assert.equal(findAll(node, "cm-md-hr").length, 1);
});

test("代码块按语言高亮，不认识的语言退回纯文本", () => {
  const container = createContainer();
  const node = renderMarkdown("```js\nconst a = 1;\n```\n\n```nope\nplain\n```", ctxFor(container));

  const blocks = findAll(node, "cm-msg-code");
  assert.equal(blocks.length, 2);
  assert.match(findByTag(blocks[0], "pre")[0].innerHTML, /class="token/);
  assert.equal(findByTag(blocks[1], "pre")[0].textContent, "plain");
});

test("原始 HTML 不解析，原样当文本", () => {
  const container = createContainer();
  const node = renderMarkdown("<div>raw</div>\n\n段落 <b>粗</b>", ctxFor(container));

  assert.equal(findAll(node, "cm-md-raw").length, 1);
  assert.match(findAll(node, "cm-md-raw")[0].textContent, /<div>raw<\/div>/);
  assert.equal(findByTag(node, "b").length, 0);
  assert.match(node.textContent, /<b>粗<\/b>/);
});

test("不认识的协议不当链接，安全的链接点击抛动作", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const node = renderMarkdown(
    "[点我](javascript:alert(1)) 与 [文档](https://a.b/doc)",
    ctxFor(container, (a) => actions.push(a)),
  );

  const links = findByTag(node, "a");
  assert.equal(links.length, 1);
  assert.equal(links[0].href, "https://a.b/doc");
  assert.equal(links[0].getAttribute("rel"), "noopener noreferrer");
  assert.match(node.textContent, /点我/);

  fire(links[0], "click");
  assert.equal(actions.length, 1);
  assert.equal(actions[0].type, "link.open");
  assert.equal(actions[0].url, "https://a.b/doc");
});

test("图片只放行 http 与 data:image", () => {
  const container = createContainer();
  const node = renderMarkdown(
    "![截图](data:image/png;base64,AAA)\n\n![坏](javascript:alert(1))",
    ctxFor(container),
  );

  assert.equal(findAll(node, "cm-msg-image").length, 1);
  assert.match(node.textContent, /坏/);
});

test("text 默认按 Markdown 渲染，附件照常显示", () => {
  const container = createContainer();
  const stream = createStream(container);

  const node = stream.append({
    kind: "text",
    role: "bot",
    text: "改好了 **README**",
    atts: [{ kind: "file", name: "README.md", size: "4 KB" }],
  });

  assert.equal(findAll(node, "cm-msg-att-file").length, 1);
  assert.equal(findByTag(node, "strong").length, 1);
});

test("markdown: false 回到纯文本", () => {
  const container = createContainer();
  const stream = createStream(container, { markdown: false });

  const node = stream.append({ kind: "text", role: "bot", text: "改好了 **README**" });
  assert.equal(findByTag(node, "strong").length, 0);
  assert.match(node.textContent, /\*\*README\*\*/);
});

test("显式传 Markdown 渲染器与默认一致", () => {
  const container = createContainer();
  const stream = createStream(container, { textRenderer: createMarkdownTextRenderer() });

  const node = stream.append({ kind: "text", role: "bot", text: "**粗**" });
  assert.equal(findByTag(node, "strong").length, 1);
});

test("textRenderer 可以完全接管 text 的渲染", () => {
  const container = createContainer();
  const stream = createStream(container, {
    textRenderer: (item, ctx) => {
      const node = ctx.doc.createElement("div");
      node.className = "cm-custom";
      node.textContent = "自定义：" + item.text;
      return node;
    },
  });

  const node = stream.append({ kind: "text", role: "bot", text: "原文" });
  assert.match(node.textContent, /自定义：原文/);
});

test("流式文本收尾时自动重绘成 Markdown", () => {
  const container = createContainer();
  const stream = createStream(container);

  const text = stream.beginText({ role: "bot" });
  text.push("改好了 ");
  text.push("**README**");
  // 流式阶段是纯文本，快。
  assert.equal(findByTag(text.node, "strong").length, 0);

  text.finish();
  assert.equal(findByTag(text.node, "strong").length, 1);
  assert.equal(container.children.length, 1);
});
