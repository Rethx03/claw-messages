import test from "node:test";
import assert from "node:assert/strict";
import { createStream, renderMessage, renderPlainText } from "../src/index.js";
import { ICONS } from "../src/icons.js";
import { createContainer, findAll, fire } from "./fake-dom.mjs";
import { SAMPLES } from "./samples.mjs";

/** @param {any} container */
function ctxFor(container, onAction) {
  return {
    doc: container.ownerDocument,
    icons: ICONS,
    emit: onAction || (() => {}),
  };
}

test("每种 kind 都能渲染出节点", () => {
  const container = createContainer();
  for (const m of SAMPLES) {
    const node = renderMessage(m, ctxFor(container));
    assert.ok(node, `${m.kind} 没有返回节点`);
    assert.ok(node.className, `${m.kind} 的根节点没有类名`);
  }
});

test("坏消息渲染成占位而不是抛错", () => {
  const container = createContainer();
  const node = renderMessage({ kind: "video" }, ctxFor(container));
  assert.match(node.textContent, /无法显示这条消息/);
  assert.match(node.textContent, /未知的 kind/);
});

test("类型不对的消息渲染成占位而不是炸掉整条流", () => {
  const container = createContainer();
  const node = renderMessage({ kind: "list", items: 123 }, ctxFor(container));
  assert.match(node.textContent, /无法显示这条消息/);
  assert.match(node.textContent, /list.items/);
});

test("读字段就抛错的消息也不会掀掉整条流", () => {
  const container = createContainer();
  const node = renderMessage(
    {
      kind: "notice",
      title: "标题",
      get detail() {
        throw new Error("boom");
      },
    },
    ctxFor(container),
  );
  assert.match(node.textContent, /无法显示这条消息/);
  assert.match(node.textContent, /渲染失败：boom/);
});

test("工具调用默认收起，点开才显示内容", () => {
  const container = createContainer();
  const node = renderMessage(SAMPLES.find((m) => m.kind === "tool" && m.diff), ctxFor(container));

  const head = findAll(node, "cm-tool-head")[0];
  assert.equal(node.getAttribute("data-open"), "false");
  assert.equal(head.getAttribute("aria-expanded"), "false");

  fire(head, "click");
  assert.equal(node.getAttribute("data-open"), "true");
  assert.equal(head.getAttribute("aria-expanded"), "true");

  fire(head, "click");
  assert.equal(node.getAttribute("data-open"), "false");
  assert.equal(head.getAttribute("aria-expanded"), "false");
});

test("工具调用的四种展开形态都能出内容", () => {
  const container = createContainer();
  const tools = SAMPLES.filter((m) => m.kind === "tool");

  const withDiff = renderMessage(tools.find((t) => t.diff), ctxFor(container));
  assert.equal(findAll(withDiff, "cm-tool-diff").length, 1);

  const withTerm = renderMessage(tools.find((t) => t.term), ctxFor(container));
  assert.equal(findAll(withTerm, "cm-tool-term").length, 1);
  assert.equal(findAll(withTerm, "cm-term-err").length, 1);

  const withResults = renderMessage(tools.find((t) => t.results), ctxFor(container));
  assert.equal(findAll(withResults, "cm-tool-result").length, 1);

  const withOutput = renderMessage(tools.find((t) => t.output), ctxFor(container));
  assert.equal(findAll(withOutput, "cm-tool-pre").length, 2);
});

test("工具的补充信息常驻显示，说明藏在展开区", () => {
  const container = createContainer();
  const tool = SAMPLES.find((m) => m.kind === "tool" && m.note);
  const node = renderMessage(tool, ctxFor(container));

  assert.equal(findAll(node, "cm-tool-meta-item").length, 1);
  assert.match(findAll(node, "cm-tool-meta-item")[0].textContent, /已中止/);
  assert.equal(node.getAttribute("data-open"), "false");
  assert.match(findAll(node, "cm-tool-note")[0].textContent, /被取消/);
});

test("审批卡的两个按钮各抛一个动作", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const ask = SAMPLES.find((m) => m.kind === "ask" && !m.danger && !m.status);
  const node = renderMessage(ask, ctxFor(container, (a) => actions.push(a)));

  const buttons = findAll(node, "cm-btn");
  assert.equal(buttons.length, 2);

  fire(buttons[0], "click");
  fire(buttons[1], "click");

  assert.equal(actions.length, 2);
  assert.deepEqual(
    actions.map((a) => [a.type, a.value]),
    [
      ["ask.answer", "allow"],
      ["ask.answer", "deny"],
    ],
  );
  assert.equal(actions[0].item, ask);
  assert.equal(actions[0].item.id, "claw_req_1");
});

test("审批卡带上能力标签、预览计数、工作目录和队列", () => {
  const container = createContainer();
  const ask = SAMPLES.find((m) => m.kind === "ask" && m.id === "claw_req_1");
  const node = renderMessage(ask, ctxFor(container));

  assert.match(findAll(node, "cm-ask-kind")[0].textContent, /写入文件/);
  assert.match(findAll(node, "cm-ask-preview")[0].textContent, /下载安装包/);
  assert.match(findAll(node, "cm-ask-preview-meta")[0].textContent, /预览 \d+ \/ 共 3200 字符/);
  assert.match(findAll(node, "cm-ask-cwd-value")[0].textContent, /desktop-bot/);
  assert.match(findAll(node, "cm-ask-queued")[0].textContent, /还有 2 个请求/);
});

test("已决的审批卡不给按钮，只显示结果、来源和理由", () => {
  const container = createContainer();
  const ask = SAMPLES.find((m) => m.kind === "ask" && m.status === "denied");
  const node = renderMessage(ask, ctxFor(container));

  assert.equal(findAll(node, "cm-btn").length, 0);
  assert.equal(node.getAttribute("data-status"), "denied");
  assert.match(node.textContent, /已拒绝/);
  assert.match(node.textContent, /自动审阅/);
  assert.match(node.textContent, /不在允许的网站里/);
});

test("思考块有推理文本时可折叠", () => {
  const container = createContainer();
  const node = renderMessage({ kind: "thinking", text: "先看现状" }, ctxFor(container));

  const head = findAll(node, "cm-thinking-head")[0];
  assert.equal(node.getAttribute("data-open"), "false");

  fire(head, "click");
  assert.equal(node.getAttribute("data-open"), "true");
  assert.equal(head.getAttribute("aria-expanded"), "true");
});

test("没有推理文本的思考块不显示折叠箭头", () => {
  const container = createContainer();
  const node = renderMessage({ kind: "thinking" }, ctxFor(container));

  assert.equal(findAll(node, "cm-thinking-body").length, 0);
  assert.equal(findAll(node, "cm-thinking-chev").length, 0);
  assert.match(node.textContent, /正在思考/);
});

test("选项、计划、记忆、产物、提示都抛动作", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const ctx = ctxFor(container, (a) => actions.push(a));

  const choice = renderMessage(SAMPLES.find((m) => m.kind === "choice"), ctx);
  fire(findAll(choice, "cm-btn")[0], "click");

  const plan = renderMessage(SAMPLES.find((m) => m.kind === "plan"), ctx);
  fire(findAll(plan, "cm-btn")[0], "click");

  const memory = renderMessage(SAMPLES.find((m) => m.kind === "memory"), ctx);
  fire(findAll(memory, "cm-btn")[0], "click");

  const artifact = renderMessage(SAMPLES.find((m) => m.kind === "artifact"), ctx);
  fire(findAll(artifact, "cm-btn")[0], "click");

  const notice = renderMessage(SAMPLES.find((m) => m.kind === "notice" && m.tone === "fail"), ctx);
  fire(findAll(notice, "cm-btn")[0], "click");

  assert.deepEqual(
    actions.map((a) => a.type),
    ["choice.pick", "plan.start", "memory.undo", "artifact.open", "action"],
  );
});

test("复制按钮带上要复制的文本", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const code = SAMPLES.find((m) => m.kind === "code");
  const node = renderMessage(code, ctxFor(container, (a) => actions.push(a)));

  fire(findAll(node, "cm-msg-code-copy")[0], "click");
  assert.equal(actions[0].type, "code.copy");
  assert.equal(actions[0].text, code.code);
});

test("createStream 给容器加类和数据主题", () => {
  const container = createContainer();
  createStream(container, { theme: "light" });

  assert.ok(container.classList.contains("cm-root"));
  assert.ok(container.classList.contains("cm-stream"));
  assert.equal(container.getAttribute("data-theme"), "light");
});

test("render / append / clear / destroy", () => {
  const container = createContainer();
  const stream = createStream(container);

  stream.render(SAMPLES);
  assert.equal(container.children.length, SAMPLES.length);

  const node = stream.append({ kind: "text", role: "bot", text: "追加的一条" });
  assert.equal(container.children.length, SAMPLES.length + 1);
  assert.match(node.textContent, /追加的一条/);

  stream.clear();
  assert.equal(container.children.length, 0);

  stream.destroy();
  assert.equal(container.classList.contains("cm-root"), false);
});

test("update 就地替换一条消息，remove 移除它", () => {
  const container = createContainer();
  const stream = createStream(container);

  const node = stream.append({ kind: "notice", title: "旧标题" });
  const next = stream.update(node, { kind: "notice", title: "新标题" });

  assert.equal(container.children.length, 1);
  assert.match(next.textContent, /新标题/);
  assert.equal(node.parentNode, null);

  stream.remove(next);
  assert.equal(container.children.length, 0);
});

test("流式文本只改文本节点，不重排整条流", () => {
  const container = createContainer();
  const stream = createStream(container);

  const before = stream.append({ kind: "text", role: "user", text: "提问" });
  const text = stream.beginText({ role: "bot" });

  text.push("你");
  text.push("好");
  assert.equal(text.text(), "你好");
  assert.match(text.node.textContent, /你好/);

  text.set("你好，世界");
  assert.equal(text.text(), "你好，世界");

  const message = text.finish();
  assert.equal(message.kind, "text");
  assert.equal(message.role, "bot");
  assert.equal(message.text, "你好，世界");

  // 前面那条消息没被重绘，节点还是同一个。
  assert.equal(container.children[0], before);
  assert.equal(container.children.length, 2);
});

test("流式思考在 finish 时标记为已结束", () => {
  const container = createContainer();
  const stream = createStream(container);

  const thinking = stream.beginThinking();
  thinking.push("先看现状");
  assert.equal(thinking.node.getAttribute("data-done"), "false");

  const message = thinking.finish();
  assert.equal(message.done, true);
  assert.equal(thinking.node.getAttribute("data-done"), "true");
  assert.match(thinking.node.textContent, /已思考/);
  assert.match(findAll(thinking.node, "cm-thinking-text")[0].textContent, /先看现状/);
});

test("宿主可以覆盖图标", () => {
  const container = createContainer();
  const stream = createStream(container, { icons: { read: "<svg id=custom></svg>" } });
  stream.render([{ kind: "tool", action: "读取文件", icon: "read", target: "a", status: "ok" }]);

  const ico = findAll(container, "cm-tool-ico")[0];
  assert.match(ico.innerHTML, /id=custom/);
});

test("未知图标不会炸", () => {
  const container = createContainer();
  const node = renderMessage(
    { kind: "tool", action: "自定义", icon: "nope", target: "a", status: "ok" },
    ctxFor(container),
  );
  assert.ok(node);
});

test("renderMessage 默认解析 Markdown，ctx.textRenderer 可以换回纯文本", () => {
  const container = createContainer();

  const parsed = renderMessage({ kind: "text", role: "bot", text: "**粗**" }, ctxFor(container));
  assert.equal(parsed.textContent, "粗");

  const ctx = ctxFor(container);
  ctx.textRenderer = renderPlainText;
  const plain = renderMessage({ kind: "text", role: "bot", text: "**粗**" }, ctx);
  assert.equal(plain.textContent, "**粗**");
});

test("子代理列表显示状态，点一条抛动作", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const agents = SAMPLES.find((m) => m.kind === "agents");
  const node = renderMessage(agents, ctxFor(container, (a) => actions.push(a)));

  const rows = findAll(node, "cm-agent");
  assert.equal(rows.length, 3);
  assert.equal(rows[0].getAttribute("data-state"), "running");
  assert.match(findAll(node, "cm-count")[0].textContent, /1 进行中 \/ 共 3/);
  assert.match(node.textContent, /进行中/);
  assert.match(node.textContent, /空闲/);
  assert.match(node.textContent, /已结束/);

  fire(rows[0], "click");
  assert.equal(actions[0].type, "agent.select");
  assert.equal(actions[0].value, "t-1");
});
