import { createStream, validateMessage, KINDS } from "../src/index.js";
import { SAMPLES } from "../test/samples.mjs";

/**
 * 组件测试页的入口：把包里的每种 kind 摆出来，并把所有交互接上动作日志。
 * 页面本身不写业务，只负责「点一下 → 看到效果 → 看到抛出来的动作」。
 */

const GROUPS = [
  { title: "文本", kinds: ["text", "code", "list", "table", "quote"] },
  { title: "工具调用", kinds: ["tool", "slash"] },
  { title: "需要你决定", kinds: ["ask", "choice", "plan", "qa"] },
  { title: "过程", kinds: ["thinking", "progress", "summary"] },
  { title: "长任务", kinds: ["job", "goal", "workflow"] },
  { title: "computer use", kinds: ["computer"] },
  { title: "定时任务", kinds: ["schedule"] },
  { title: "任务分发", kinds: ["dispatch", "agents"] },
  { title: "产出", kinds: ["image", "artifact", "memory", "delivery"] },
  { title: "连接", kinds: ["connect"] },
  { title: "异常", kinds: ["notice"] },
];

const galleryEl = document.getElementById("gallery");
const liveEl = document.getElementById("live");
const logEl = document.getElementById("log");
const summaryEl = document.getElementById("summary");
const editorEl = document.getElementById("editor");
const editorStatusEl = document.getElementById("editor-status");
const mdToggle = document.getElementById("md-toggle");
const themeButtons = Array.from(document.querySelectorAll("[data-theme-btn]"));

let theme = "dark";
let markdown = true;
let live = null;

/** 把动作写进日志，最新的在最上面。 */
function log(action) {
  const bits = [action.type];
  if (action.value !== undefined) bits.push("value=" + JSON.stringify(action.value));
  if (action.label) bits.push("label=" + action.label);
  if (action.url) bits.push("url=" + action.url);
  if (action.text) bits.push("text=" + JSON.stringify(String(action.text).slice(0, 24)));

  const li = document.createElement("li");
  li.textContent = bits.join(" · ");
  logEl.prepend(li);
  while (logEl.children.length > 40) logEl.lastElementChild.remove();
}

function streamOptions() {
  return { theme, onAction: log, markdown };
}

/** 按分组把样例铺开，每组一个独立的流。 */
function renderGallery() {
  galleryEl.textContent = "";
  for (const group of GROUPS) {
    const items = SAMPLES.filter((m) => group.kinds.includes(m.kind));
    if (!items.length) continue;

    const title = document.createElement("h3");
    title.className = "group-title";
    title.textContent = `${group.title}（${group.kinds.join(" / ")}）`;
    galleryEl.appendChild(title);

    const box = document.createElement("div");
    galleryEl.appendChild(box);
    createStream(box, streamOptions()).render(items);
  }
}

function makeLive() {
  liveEl.textContent = "";
  live = createStream(liveEl, streamOptions());
}

function applyTheme(next) {
  theme = next;
  document.documentElement.setAttribute("data-page-theme", next);
  for (const el of document.querySelectorAll(".cm-root")) el.setAttribute("data-theme", next);
  for (const b of themeButtons) b.setAttribute("aria-pressed", String(b.dataset.themeBtn === next));
}

const DEMOS = {
  /** 逐字推增量，接近真实 token 的节奏；收尾只在开着 Markdown 时重绘。 */
  "stream-text"() {
    const text = live.beginText({ role: "bot" });
    const chars = Array.from("改好了 **README** 的安装步骤，顺手补了 Node 版本要求。");
    let i = 0;
    const timer = setInterval(() => {
      if (i < chars.length) {
        text.push(chars[i++]);
        return;
      }
      clearInterval(timer);
      text.finish(); // 收尾自动按当前渲染器重绘（默认 Markdown）
    }, 24);
  },

  "stream-thinking"() {
    const thinking = live.beginThinking();
    const chars = Array.from("先看 README 的现状，再改安装步骤。");
    let i = 0;
    const timer = setInterval(() => {
      if (i < chars.length) {
        thinking.push(chars[i++]);
        return;
      }
      clearInterval(timer);
      thinking.finish({ open: true });
    }, 28);
  },

  /** 持续输出、进度和完成通知一起演：长任务控制器。 */
  "stream-job"() {
    const job = live.beginJob({ title: "构建安装包", target: "npm run dist", open: true });
    const lines = ["打包 renderer…", "打包 main…", "签名…"];
    let step = 0;
    const timer = setInterval(() => {
      if (step < lines.length) {
        job.push((step ? "\n" : "") + lines[step]);
        job.progress({ value: step + 1, max: lines.length });
        step += 1;
        return;
      }
      clearInterval(timer);
      job.status("ok");
      job.finish({
        notice: { title: "构建完成", detail: "产物 3 个，0 个失败。", actions: ["打开目录"] },
      });
    }, 420);
  },

  /** computer use 状态：说明就地更新，结束后状态卡自己收尾。 */
  "demo-computer"() {
    const computer = live.beginComputer({
      title: "正在操作电脑",
      app: "Chrome",
      meta: ["已用 0 秒"],
    });
    const notes = ["正在点击搜索结果", "正在输入关键词", "正在等待页面加载"];
    let i = 0;
    const timer = setInterval(() => {
      if (i < notes.length) {
        computer.note(notes[i]);
        i += 1;
        return;
      }
      clearInterval(timer);
      computer.finish({ status: "ok", note: "操作完成，页面已跳到搜索结果。" });
    }, 900);
  },

  update() {
    const node = live.append({ kind: "notice", title: "旧标题", detail: "马上会被就地替换" });
    setTimeout(() => {
      live.update(node, { kind: "notice", tone: "warn", title: "新标题", detail: "已经换成另一条消息" });
    }, 900);
  },

  remove() {
    const node = live.append({ kind: "notice", title: "这条会在 1 秒后移除" });
    setTimeout(() => live.remove(node), 1000);
  },

  bad() {
    live.append({ kind: "list", items: 123 });
    live.append({ kind: "video" });
  },

  clear() {
    live.clear();
  },

  "render-json"() {
    let parsed;
    try {
      parsed = JSON.parse(editorEl.value);
    } catch (error) {
      editorStatusEl.textContent = "JSON 解析失败：" + error.message;
      return;
    }

    const check = validateMessage(parsed);
    if (!check.ok) {
      editorStatusEl.textContent = "校验没过：" + check.errors.join("；");
      return;
    }

    editorStatusEl.textContent = "已追加一条 " + parsed.kind;
    live.append(parsed);
  },
};

for (const button of document.querySelectorAll("[data-demo]")) {
  button.addEventListener("click", () => DEMOS[button.dataset.demo]());
}

for (const button of themeButtons) {
  button.addEventListener("click", () => applyTheme(button.dataset.themeBtn));
}

mdToggle.addEventListener("change", () => {
  markdown = mdToggle.checked;
  renderGallery();
  makeLive();
});

editorEl.value = JSON.stringify(
  {
    kind: "ask",
    id: "claw_req_demo",
    capability: "运行命令",
    title: "运行命令",
    target: "npm test",
    cwd: "D:\\codespace\\desktop-bot",
    queued: 1,
  },
  null,
  2,
);

const covered = new Set(SAMPLES.map((m) => m.kind));
const missing = KINDS.filter((k) => !covered.has(k));
summaryEl.textContent =
  `共 ${KINDS.length} 种 kind，样例 ${SAMPLES.length} 条` + (missing.length ? `，缺样例：${missing.join(" / ")}` : "");

applyTheme(theme);
renderGallery();
makeLive();
