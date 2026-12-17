import test from "node:test";
import assert from "node:assert/strict";
import { createStream, renderMessage, validateMessage } from "../src/index.js";
import { ICONS } from "../src/icons.js";
import { createContainer, findAll, fire } from "./fake-dom.mjs";
import { SAMPLES } from "./samples.mjs";

/**
 * 新增组件的渲染与动作测试：长任务（job / goal / workflow）、computer use、
 * 定时任务、任务分发、问答、斜杠命令、交付卡片、连接。
 *
 * @param {any} container
 * @param {(action: any) => void} [onAction]
 */
function ctxFor(container, onAction) {
  return {
    doc: container.ownerDocument,
    icons: ICONS,
    emit: onAction || (() => {}),
  };
}

/**
 * @param {string} kind
 * @param {(m: any) => boolean} [pick]
 */
function sample(kind, pick) {
  const found = SAMPLES.filter((m) => m.kind === kind).find(pick || (() => true));
  assert.ok(found, "缺少样例：" + kind);
  return found;
}

test("长任务卡带进度、持续输出和独立控制", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const item = sample("job", (m) => m.status === "run");
  const node = renderMessage(item, ctxFor(container, (a) => actions.push(a)));

  assert.equal(node.getAttribute("data-status"), "run");
  assert.equal(findAll(node, "cm-run-progress").length, 1);
  assert.equal(findAll(node, "cm-run-progress-label")[0].textContent, "3 / 12");
  assert.match(findAll(node, "cm-run-output")[0].textContent, /打包 renderer/);
  assert.match(findAll(node, "cm-run-meta-item")[0].textContent, /已用 42 秒/);

  const buttons = findAll(node, "cm-btn");
  assert.deepEqual(
    buttons.map((b) => b.textContent),
    ["暂停", "取消"],
  );

  fire(buttons[0], "click");
  assert.equal(actions[0].type, "job.control");
  assert.equal(actions[0].value, "pause");
  assert.equal(actions[0].item, item);

  // 点了不立刻结算：先进入等待，状态不动，按钮收起。
  assert.equal(node.getAttribute("data-status"), "run");
  assert.match(findAll(node, "cm-pill")[0].textContent, /暂停中/);
  assert.equal(findAll(node, "cm-btn").length, 0);
});

test("控制要等宿主确认才结算，finish 不会把状态跳回去", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const stream = createStream(container, { onAction: (a) => actions.push(a) });

  const job = stream.beginJob({ title: "构建安装包", status: "run" });
  const node = job.node;

  fire(findAll(node, "cm-btn")[0], "click");
  assert.equal(actions[0].type, "job.control");
  assert.match(findAll(node, "cm-pill")[0].textContent, /暂停中/);
  assert.equal(findAll(node, "cm-btn").length, 0);

  // 宿主还没处理就 finish()：回写的是点击前的状态，卡片不能跳回「进行中」。
  job.finish({ output: "还在跑" });
  assert.equal(node.getAttribute("data-status"), "run");
  assert.match(findAll(node, "cm-pill")[0].textContent, /暂停中/);
  assert.match(findAll(node, "cm-run-output")[0].textContent, /还在跑/);

  // 宿主确认：结算成已暂停，按钮换成继续 / 取消。
  job.status("paused");
  assert.equal(node.getAttribute("data-status"), "paused");
  assert.match(findAll(node, "cm-pill")[0].textContent, /已暂停/);
  assert.deepEqual(
    findAll(node, "cm-btn").map((b) => b.textContent),
    ["继续", "取消"],
  );
});

test("宿主在 onAction 里同步回执也能结算", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  /** @type {any} */
  let job = null;
  const stream = createStream(container, {
    onAction: (a) => {
      actions.push(a);
      // 回调里卡片已经是等待态，宿主可以当场确认。
      if (a.type === "job.control" && a.value === "pause") job.confirm(a.requestId);
    },
  });

  job = stream.beginJob({ title: "构建安装包", status: "run" });
  const node = job.node;

  fire(findAll(node, "cm-btn")[0], "click");

  assert.equal(actions[0].requestId, "job-1");
  assert.equal(node.getAttribute("data-status"), "paused");
  assert.match(findAll(node, "cm-pill")[0].textContent, /已暂停/);
  assert.equal(findAll(node, "cm-btn").length, 2);
});

test("迟到的旧回执不会结算后一次点击", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const stream = createStream(container, { onAction: (a) => actions.push(a) });

  const job = stream.beginJob({ title: "构建安装包", status: "run" });
  const node = job.node;

  // 第一次：暂停，宿主确认。
  fire(findAll(node, "cm-btn")[0], "click");
  const pauseId = actions[0].requestId;
  job.confirm(pauseId);
  assert.equal(node.getAttribute("data-status"), "paused");

  // 第二次：继续。宿主迟到的暂停回执不该结算它。
  fire(findAll(node, "cm-btn")[0], "click");
  const resumeId = actions[1].requestId;
  assert.notEqual(resumeId, pauseId);

  job.confirm(pauseId);
  assert.equal(node.getAttribute("data-status"), "paused");
  assert.match(findAll(node, "cm-pill")[0].textContent, /继续中/);
  assert.equal(findAll(node, "cm-btn").length, 0);

  // 对上号的回执才结算。
  job.confirm(resumeId);
  assert.equal(node.getAttribute("data-status"), "run");
  assert.match(findAll(node, "cm-pill")[0].textContent, /进行中/);
});

test("宿主拒绝控制时恢复按钮，确认走 confirm 也一样结算", () => {
  const container = createContainer();
  const stream = createStream(container);

  const job = stream.beginJob({ title: "构建安装包", status: "run" });
  const node = job.node;

  fire(findAll(node, "cm-btn")[0], "click");
  assert.equal(findAll(node, "cm-btn").length, 0);

  job.reject();
  assert.equal(node.getAttribute("data-status"), "run");
  assert.deepEqual(
    findAll(node, "cm-btn").map((b) => b.textContent),
    ["暂停", "取消"],
  );

  fire(findAll(node, "cm-btn")[0], "click");
  job.confirm();
  assert.equal(node.getAttribute("data-status"), "paused");
  assert.match(findAll(node, "cm-pill")[0].textContent, /已暂停/);
});

test("长任务的完成通知挂在自己的 kind 上", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const item = sample("job", (m) => m.status === "ok");
  const node = renderMessage(item, ctxFor(container, (a) => actions.push(a)));

  const notice = findAll(node, "cm-notice")[0];
  assert.match(notice.textContent, /同步完成/);

  fire(findAll(notice, "cm-btn")[0], "click");
  assert.equal(actions[0].type, "job.action");
  assert.equal(actions[0].label, "查看改动");
  assert.equal(actions[0].item, item);
});

test("长任务的输出区可以收起", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const node = renderMessage(
    sample("job", (m) => m.status === "run"),
    ctxFor(container, (a) => actions.push(a)),
  );

  assert.equal(node.getAttribute("data-open"), "true");
  fire(findAll(node, "cm-run-head")[0], "click");
  assert.equal(node.getAttribute("data-open"), "false");
  assert.equal(actions[0].type, "job.toggle");
  assert.equal(actions[0].value, "closed");
});

test("goal 带指标，workflow 带步骤", () => {
  const container = createContainer();

  const goal = renderMessage(sample("goal"), ctxFor(container));
  assert.equal(findAll(goal, "cm-run-metric").length, 2);
  assert.match(findAll(goal, "cm-run-metric-value")[0].textContent, /1\.8s/);
  assert.equal(findAll(goal, "cm-run-metric")[1].getAttribute("data-state"), "done");

  const workflow = renderMessage(
    sample("workflow", (m) => m.status === "run"),
    ctxFor(container),
  );
  const steps = findAll(workflow, "cm-run-step");
  assert.equal(steps.length, 3);
  assert.deepEqual(
    steps.map((s) => s.getAttribute("data-state")),
    ["done", "run", "todo"],
  );
});

test("流式长任务只改输出节点，进度、状态和通知都能增量更新", () => {
  const container = createContainer();
  const stream = createStream(container);

  const job = stream.beginJob({ title: "构建安装包", target: "npm run dist" });
  const node = job.node;
  const pauseButton = findAll(node, "cm-btn")[0];

  job.push("> npm run dist\n");
  job.push("  打包 renderer…");
  assert.equal(job.output(), "> npm run dist\n  打包 renderer…");
  assert.match(findAll(node, "cm-run-output")[0].textContent, /打包 renderer/);
  // 增量只改输出：按钮没有被重建。
  assert.equal(findAll(node, "cm-btn")[0], pauseButton);

  job.progress({ value: 1, max: 2 });
  assert.equal(findAll(node, "cm-run-progress-label")[0].textContent, "1 / 2");

  job.status("ok");
  assert.equal(node.getAttribute("data-status"), "ok");

  const message = job.finish({ notice: { title: "构建完成" } });
  assert.equal(message.kind, "job");
  assert.equal(message.notice.title, "构建完成");
  assert.match(node.textContent, /构建完成/);

  // 节点没被换掉，流里也只有这一条。
  assert.equal(job.node, node);
  assert.equal(container.children.length, 1);
});

test("流式 goal 和 workflow 用同一套控制器", () => {
  const container = createContainer();
  const stream = createStream(container);

  const goal = stream.beginGoal({ title: "首屏 1 秒内" });
  goal.push("开始压包体积");
  assert.match(goal.node.textContent, /开始压包体积/);

  const workflow = stream.beginWorkflow({ title: "发布流程" });
  workflow.setOutput("正在打包");
  assert.equal(workflow.output(), "正在打包");

  // 中途改结构化字段：节点不变，步骤跟着更新。
  const node = workflow.node;
  workflow.update({
    steps: [
      { text: "跑测试", state: "done" },
      { text: "打包", state: "run" },
    ],
  });
  assert.equal(workflow.node, node);
  const steps = findAll(node, "cm-run-step");
  assert.equal(steps.length, 2);
  assert.equal(steps[1].getAttribute("data-state"), "run");

  assert.equal(container.children.length, 2);
});

test("computer use 是一张状态卡：进行中给停止，点了先等宿主确认", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const node = renderMessage(
    sample("computer", (m) => m.status === "run"),
    ctxFor(container, (a) => actions.push(a)),
  );

  assert.equal(node.getAttribute("data-status"), "run");
  assert.match(findAll(node, "cm-computer-title")[0].textContent, /正在操作电脑/);
  assert.match(findAll(node, "cm-computer-app")[0].textContent, /Chrome/);
  assert.match(findAll(node, "cm-computer-note")[0].textContent, /正在点击搜索结果/);
  assert.match(findAll(node, "cm-computer-meta-item")[0].textContent, /已用 12 秒/);

  // 进行中：三个点在跑，胶囊是「进行中」，给停止按钮。
  assert.equal(findAll(node, "cm-computer-dots")[0].hidden, false);
  assert.match(findAll(node, "cm-pill")[0].textContent, /进行中/);

  fire(findAll(node, "cm-btn")[0], "click");
  assert.equal(actions[0].type, "computer.stop");

  // 点了不立刻结算：胶囊换成「停止中」，按钮收起，状态不动。
  assert.equal(node.getAttribute("data-status"), "run");
  assert.match(findAll(node, "cm-pill")[0].textContent, /停止中/);
  assert.equal(findAll(node, "cm-btn").length, 0);
});

test("computer use 停止要等宿主确认，finish 不会跳回去", () => {
  const container = createContainer();
  const stream = createStream(container);

  const computer = stream.beginComputer({ title: "正在操作电脑", app: "Chrome" });
  const node = computer.node;

  fire(findAll(node, "cm-btn")[0], "click");
  assert.match(findAll(node, "cm-pill")[0].textContent, /停止中/);

  // 宿主还没处理就 finish()：回写的是点击前的状态，不能跳回「进行中」。
  computer.finish({ note: "还在操作" });
  assert.match(findAll(node, "cm-pill")[0].textContent, /停止中/);
  assert.match(findAll(node, "cm-computer-note")[0].textContent, /还在操作/);

  computer.status("idle");
  assert.equal(node.getAttribute("data-status"), "idle");
  assert.match(findAll(node, "cm-pill")[0].textContent, /已取消/);
  assert.equal(findAll(node, "cm-btn").length, 0);
});

test("computer use 停止被拒绝时恢复按钮", () => {
  const container = createContainer();
  const stream = createStream(container);

  const computer = stream.beginComputer({ title: "正在操作电脑" });
  const node = computer.node;

  fire(findAll(node, "cm-btn")[0], "click");
  assert.equal(findAll(node, "cm-btn").length, 0);

  computer.reject();
  assert.equal(node.getAttribute("data-status"), "run");
  assert.equal(findAll(node, "cm-btn").length, 1);
  assert.match(findAll(node, "cm-pill")[0].textContent, /进行中/);
});

test("computer use 结束后不显示进行中的三个点", () => {
  const container = createContainer();
  const node = renderMessage(
    sample("computer", (m) => m.status === "ok"),
    ctxFor(container),
  );

  assert.equal(findAll(node, "cm-computer-dots")[0].hidden, true);
  assert.equal(findAll(node, "cm-btn").length, 0);
  assert.match(node.textContent, /搜索结果已打开/);
});

test("流式 computer use 状态就地更新，不重绘整张卡", () => {
  const container = createContainer();
  const stream = createStream(container);

  const computer = stream.beginComputer({ title: "正在操作电脑", app: "Chrome" });
  const node = computer.node;
  const pill = findAll(node, "cm-pill")[0];

  computer.note("正在点击搜索结果");
  assert.match(findAll(node, "cm-computer-note")[0].textContent, /正在点击搜索结果/);
  // 只改文字：节点和胶囊都没被重建。
  assert.equal(computer.node, node);
  assert.equal(findAll(node, "cm-pill")[0], pill);

  const message = computer.finish({ status: "ok", note: "操作完成。" });
  assert.equal(message.kind, "computer");
  assert.equal(node.getAttribute("data-status"), "ok");
  assert.match(node.textContent, /操作完成/);
  assert.equal(container.children.length, 1);
});

test("定时任务每条独立控制", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const node = renderMessage(sample("schedule"), ctxFor(container, (a) => actions.push(a)));

  const rows = findAll(node, "cm-schedule-task");
  assert.equal(rows.length, 2);
  assert.equal(rows[0].getAttribute("data-enabled"), "true");
  assert.equal(rows[1].getAttribute("data-enabled"), "false");
  assert.match(findAll(node, "cm-count")[0].textContent, /1 启用 \/ 共 2/);
  assert.match(rows[0].textContent, /0 9 \* \* 1-5/);

  const buttons = findAll(rows[1], "cm-btn");
  assert.deepEqual(
    buttons.map((b) => b.textContent),
    ["启用", "立即运行", "编辑"],
  );

  fire(buttons[0], "click");
  assert.equal(actions[0].type, "schedule.toggle");
  assert.equal(actions[0].value, "s-2");
  assert.equal(actions[0].text, "on");
  assert.equal(rows[1].getAttribute("data-enabled"), "true");
  // 顶部计数跟着本地点的启停走。
  assert.match(findAll(node, "cm-count")[0].textContent, /2 启用 \/ 共 2/);

  fire(findAll(rows[1], "cm-btn")[1], "click");
  assert.equal(actions[1].type, "schedule.run");
  assert.equal(actions[1].value, "s-2");

  fire(findAll(rows[1], "cm-btn")[2], "click");
  assert.equal(actions[2].type, "schedule.edit");
});

test("任务分发显示回调，取消和重试各抛动作", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const node = renderMessage(sample("dispatch"), ctxFor(container, (a) => actions.push(a)));

  const rows = findAll(node, "cm-dispatch-task");
  assert.equal(rows.length, 3);
  assert.match(findAll(node, "cm-count")[0].textContent, /1 已回调 \/ 共 3/);
  assert.match(rows[1].textContent, /回调：128 个用例全过/);

  fire(findAll(rows[0], "cm-btn")[0], "click");
  assert.equal(actions[0].type, "dispatch.cancel");
  assert.equal(actions[0].value, "d-1");
  assert.equal(rows[0].getAttribute("data-state"), "idle");
  assert.match(rows[0].textContent, /已取消/);
  // 取消后不再转圈。
  assert.equal(findAll(rows[0], "cm-spin").length, 0);

  fire(findAll(rows[2], "cm-btn")[0], "click");
  assert.equal(actions[1].type, "dispatch.retry");
  assert.equal(actions[1].value, "d-3");
});

test("问答卡：选项、回车和跳过都抛动作并换成结果态", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const ctx = ctxFor(container, (a) => actions.push(a));
  const pending = () => sample("qa", (m) => !m.status);

  const picked = renderMessage(pending(), ctx);
  fire(findAll(picked, "cm-btn")[0], "click");
  assert.equal(actions[0].type, "qa.answer");
  assert.equal(actions[0].value, "npm 官方");
  assert.equal(picked.getAttribute("data-status"), "answered");
  assert.match(picked.textContent, /已回答：npm 官方/);

  const typed = renderMessage(pending(), ctx);
  const input = findAll(typed, "cm-qa-input")[0];
  input.value = "https://registry.example.com";
  fire(input, "keydown", { key: "Enter", preventDefault() {} });
  assert.equal(actions[1].type, "qa.answer");
  assert.equal(actions[1].value, "https://registry.example.com");

  const skipped = renderMessage(pending(), ctx);
  const buttons = findAll(skipped, "cm-btn");
  fire(buttons[buttons.length - 1], "click");
  assert.equal(actions[2].type, "qa.skip");
  assert.equal(skipped.getAttribute("data-status"), "skipped");
  assert.match(skipped.textContent, /已跳过/);

  const answered = renderMessage(sample("qa", (m) => m.status === "answered"), ctx);
  assert.equal(findAll(answered, "cm-qa-input").length, 0);
  assert.match(answered.textContent, /已回答：先发到灰度/);
});

test("输入法组词中的回车不提交答案", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const node = renderMessage(
    sample("qa", (m) => !m.status),
    ctxFor(container, (a) => actions.push(a)),
  );

  const input = findAll(node, "cm-qa-input")[0];
  input.value = "ni'hao";

  // 组词中的回车是选词：不能提交，输入框也还在。
  fire(input, "keydown", { key: "Enter", isComposing: true, preventDefault() {} });
  assert.equal(actions.length, 0);
  assert.equal(findAll(node, "cm-qa-input").length, 1);

  // 组词结束后的回车才提交。
  fire(input, "keydown", { key: "Enter", isComposing: false, preventDefault() {} });
  assert.equal(actions.length, 1);
  assert.equal(actions[0].type, "qa.answer");
});

test("斜杠命令卡是命令发出后的回执，只展示不抛动作", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const node = renderMessage(
    sample("slash", (m) => m.status === "ok"),
    ctxFor(container, (a) => actions.push(a)),
  );

  assert.match(findAll(node, "cm-slash-name")[0].textContent, /\/compact/);
  assert.match(findAll(node, "cm-slash-args")[0].textContent, /--keep 3/);
  assert.match(findAll(node, "cm-slash-desc")[0].textContent, /压缩当前上下文/);
  assert.match(findAll(node, "cm-slash-output")[0].textContent, /128k 压到 46k/);
  assert.match(findAll(node, "cm-pill")[0].textContent, /完成/);

  assert.equal(findAll(node, "cm-btn").length, 0);
  assert.equal(actions.length, 0);
});

test("斜杠命令缺命令名会被拦下", () => {
  assert.equal(validateMessage({ kind: "slash" }).ok, false);
  assert.equal(validateMessage({ kind: "slash", name: "/clear" }).ok, true);
});

test("交付卡片按条目类型渲染，打开按钮带上名字和类型", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const node = renderMessage(sample("delivery"), ctxFor(container, (a) => actions.push(a)));

  const rows = findAll(node, "cm-delivery-item");
  assert.equal(rows.length, 3);
  assert.deepEqual(
    rows.map((r) => r.getAttribute("data-kind")),
    ["image", "att", "artifact"],
  );
  assert.equal(findAll(rows[0], "cm-delivery-thumb").length, 1);
  assert.equal(findAll(rows[1], "cm-delivery-item-ico").length, 1);

  fire(findAll(rows[2], "cm-btn")[0], "click");
  assert.equal(actions[0].type, "delivery.open");
  assert.equal(actions[0].value, "manual-pdf");
  assert.equal(actions[0].label, "安装说明.pdf");
});

test("同名交付条目靠 ID 区分", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const node = renderMessage(
    {
      kind: "delivery",
      items: [
        { id: "a/report.md", kind: "att", name: "report.md" },
        { id: "b/report.md", kind: "att", name: "report.md" },
      ],
    },
    ctxFor(container, (a) => actions.push(a)),
  );

  const buttons = findAll(node, "cm-btn");
  fire(buttons[0], "click");
  fire(buttons[1], "click");

  assert.deepEqual(
    actions.map((a) => a.value),
    ["a/report.md", "b/report.md"],
  );
});

test("连接卡按类型出标签，连接与断开各抛动作", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const node = renderMessage(sample("connect"), ctxFor(container, (a) => actions.push(a)));

  const rows = findAll(node, "cm-connect-entry");
  assert.equal(rows.length, 3);
  assert.deepEqual(
    rows.map((r) => r.getAttribute("data-type")),
    ["mcp", "plugin", "external"],
  );
  assert.match(rows[0].textContent, /MCP/);
  assert.match(rows[0].textContent, /12 个工具/);
  assert.match(findAll(node, "cm-count")[0].textContent, /1 已连接 \/ 共 3/);

  fire(findAll(rows[0], "cm-btn")[0], "click");
  assert.equal(actions[0].type, "connect.toggle");
  assert.equal(actions[0].value, "mcp-1");
  assert.equal(actions[0].text, "off");

  fire(findAll(rows[1], "cm-btn")[0], "click");
  assert.equal(actions[1].type, "connect.toggle");
  assert.equal(actions[1].text, "on");
});

test("连接中的条目不能重复点", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const node = renderMessage(
    {
      kind: "connect",
      entries: [{ id: "mcp-2", type: "mcp", name: "github", state: "connecting" }],
    },
    ctxFor(container, (a) => actions.push(a)),
  );

  const button = findAll(node, "cm-btn")[0];
  assert.equal(button.disabled, true);
  assert.match(button.textContent, /连接中/);

  fire(button, "click");
  assert.equal(actions.length, 0);
});

test("连接首击即锁定，连点两次只发一条", () => {
  const container = createContainer();
  /** @type {any[]} */
  const actions = [];
  const node = renderMessage(
    {
      kind: "connect",
      entries: [{ id: "ext-1", type: "external", name: "GitHub", state: "disconnected" }],
    },
    ctxFor(container, (a) => actions.push(a)),
  );

  const button = findAll(node, "cm-btn")[0];
  fire(button, "click");
  assert.equal(actions.length, 1);
  assert.equal(button.disabled, true);
  assert.match(button.textContent, /连接中/);

  fire(button, "click");
  assert.equal(actions.length, 1);
});

test("流式长任务必须给标题，收尾的消息要能过校验", () => {
  const container = createContainer();
  const stream = createStream(container);

  assert.throws(() => stream.beginJob(), /title/);
  assert.throws(() => stream.beginJob({ title: "  " }), /title/);

  const job = stream.beginJob({ title: "构建安装包" });
  job.push("打包…");
  const check = validateMessage(job.finish());
  assert.equal(check.ok, true, check.errors.join("；"));
});

test("流式控制器收尾的消息都能过校验，存下来能回放", () => {
  const container = createContainer();
  const stream = createStream(container);

  for (const message of [
    stream.beginGoal({ title: "首屏 1 秒内" }).finish(),
    stream.beginWorkflow({ title: "发布流程" }).finish(),
    stream.beginComputer().finish(),
    stream.beginText({ role: "bot" }).finish(),
    stream.beginThinking().finish(),
  ]) {
    const check = validateMessage(message);
    assert.equal(check.ok, true, `${message.kind} 校验失败：${check.errors.join("；")}`);
  }
});

test("已开始的计划卡不再给按钮", () => {
  const container = createContainer();
  const node = renderMessage(sample("plan", (m) => m.status === "started"), ctxFor(container));

  assert.equal(node.getAttribute("data-status"), "started");
  assert.equal(findAll(node, "cm-btn").length, 0);
  assert.match(node.textContent, /已开始/);
});

test("新增 kind 的坏字段降级成占位", () => {
  const container = createContainer();

  const badProgress = renderMessage(
    { kind: "job", title: "x", progress: { value: "一半" } },
    ctxFor(container),
  );
  assert.match(badProgress.textContent, /无法显示这条消息/);
  assert.match(badProgress.textContent, /job\.progress/);

  const badStatus = validateMessage({ kind: "goal", title: "x", status: "done" });
  assert.equal(badStatus.ok, false);

  const badTasks = validateMessage({ kind: "schedule", tasks: [{ id: "1" }] });
  assert.equal(badTasks.ok, false);
  assert.ok(badTasks.errors.some((e) => e.includes("schedule.tasks")));

  const badEntry = validateMessage({
    kind: "connect",
    entries: [{ id: "1", type: "mcp", name: "x", state: "on" }],
  });
  assert.equal(badEntry.ok, false);

  // 交付条目必须有 ID，否则同名文件分不开。
  const badDelivery = validateMessage({ kind: "delivery", items: [{ kind: "att", name: "a.md" }] });
  assert.equal(badDelivery.ok, false);
});
