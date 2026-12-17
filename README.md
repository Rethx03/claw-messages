# claw-messages

Claw 消息组件：bot 回复可能出现的各种信息形态。原生 DOM，浏览器与 Electron 渲染进程都能直接用；`text` 默认按 Markdown 渲染（marked + prismjs），可用 `markdown: false` 关掉。

## 为什么单独成包

运行时（`electron/harness`、`agent/tools`）产出消息，UI 负责显示。这两端之间原本没有契约——原型里是一堆临时对象，字段名和渲染函数隐式约定。把 `kind` 判别联合固化成类型之后，两边可以各自演化。

**进包**：27 种消息组件的渲染、样式、图标、schema 校验。

**留在应用**：布局、bot 列表、输入框、标注栏、头像与示例数据。

## 用法

```js
import { createStream } from "claw-messages";
import "claw-messages/styles.css";

const stream = createStream(document.getElementById("stream"), {
  theme: "light",              // "light" | "dark"，默认 dark
  markdown: true,              // 默认 true；false 时 text 按纯文本渲染
  onAction(action) {
    // 所有按钮动作都走这里
    console.log(action.type, action.item, action.value);
  },
  icons: { read: "<svg>…</svg>" },   // 可选，覆盖或新增图标
});

stream.render(messages);        // 整段重绘
const node = stream.append(m);  // 追加一条，返回节点
stream.update(node, m2);        // 就地替换一条的渲染，返回新节点
stream.remove(node);            // 移除一条
stream.clear();
stream.destroy();               // 还原容器上由本包加的类
```

流式回复不要每个增量重绘整段，用控制器：

```js
const text = stream.beginText({ role: "bot" });
text.push("你");            // 追加增量，只改文本节点
text.push("好");
text.set("你好，世界");      // 或整体替换
text.finish();              // 收尾：按渲染器重绘（默认 Markdown）并返回最终消息

const thinking = stream.beginThinking();
thinking.push("先看现状");
thinking.finish();          // 缺省标记为已结束
```

长任务（`job` / `goal` / `workflow`）用同一套控制器，持续输出、进度、状态和完成通知都能增量更新：

```js
const job = stream.beginJob({ title: "构建安装包", target: "npm run dist" });
job.push("打包 renderer…");                    // 持续输出，只改输出节点
job.progress({ value: 3, max: 12 });           // 进度
job.status("ok");                              // 状态
job.finish({ notice: { title: "构建完成" } });  // 完成通知，返回最终消息
```

`beginGoal` / `beginWorkflow` 用法相同，`title` 必填：收尾的消息要能过 `validateMessage`，存下来才能回放。`update(patch)` 用来中途改结构化字段（workflow 的 `steps`、goal 的 `metrics`），节点不变；`finish(patch)` 语义上是收尾。卡上的控制按钮（暂停 / 继续 / 取消 / 重试 / 立即运行）由 `status` 推导，宿主可以用 `controls` 字段指定给哪几个。

**控制按钮点了不会立刻结算**：先进入等待态（显示「暂停中」、收起按钮），再把 `<kind>.control` 抛给宿主——顺序不能反，宿主可能在 `onAction` 里就同步回执。动作里带 `requestId`；`confirm(requestId)` / `reject(requestId)` 只认当前这次操作，迟到的旧回执不会误结算后一次点击。宿主回写新状态也算确认，回写点击前的状态只说明还没处理；失败时 `reject()` 恢复按钮。

computer use 状态卡也有控制器，状态和说明就地更新，节点不变：

```js
const computer = stream.beginComputer({ title: "正在操作电脑", app: "Chrome" });
computer.note("正在点击搜索结果");              // 当前在做什么
computer.finish({ status: "ok", note: "操作完成。" });
```

「停止」同样先进入等待态再发事件，回执同样凭 `requestId` 对账：`confirm(requestId)` 结算成已取消，`reject(requestId)` 恢复按钮。

单条渲染也可以直接用：

```js
import { renderMessage, validateMessage } from "claw-messages";

const { ok, errors } = validateMessage(msg);   // 入库前挡掉写错的字段
const node = renderMessage(msg, ctx);
```

校验覆盖必填字段、字段类型和枚举取值；`renderMessage` 对校验失败、未知 `kind` 和渲染抛错一律降级成占位块，不会让整条流消失。

折叠（工具卡、思考块）、入场淡入和状态切换动画都由样式表驱动，务必引入 `claw-messages/styles.css`；开了系统的「减少动态效果」会整体关掉这些动画。

## 消息类型

`kind` 判别联合，共 27 种：

| kind | 说明 |
|---|---|
| `text` | 文本消息，默认按 Markdown 渲染；`role` 为 `user` / `bot`，可带 `atts` 附件 |
| `code` | 代码块，带语言标签和复制按钮 |
| `list` | 无序 / 有序列表 |
| `table` | 表格 |
| `quote` | 引用块 |
| `tool` | 工具调用；展开内容分四种：普通文本 / `diff` / `term` / `results`；`meta` 是常驻显示的补充信息，`note` 在展开区 |
| `ask` | 审批卡，`danger: true` 是危险操作；`status` 为 `allowed` / `denied` 时不显示按钮，只显示结果、来源与理由 |
| `choice` | 选项按钮组 |
| `plan` | 计划步骤 + 开始执行；`status` 为 `started` / `done` 时不再显示按钮 |
| `thinking` | 思考中；`text` 是可折叠的推理文本，`done` 标记结束 |
| `progress` | 多步进度，步骤状态 `done` / `run` / `fail` / `todo` |
| `summary` | 完成总结：统计、文件清单、后续动作 |
| `image` | 图片 |
| `artifact` | 文件产物 |
| `memory` | 记忆写入提示，可撤销 |
| `notice` | 异常提示，`tone` 为 `fail` / `warn` / 空 |
| `agents` | 子代理列表，`state` 为 `running` / `idle` / `closed` |
| `job` | 长任务：持续输出、进度、完成通知、独立控制（暂停 / 继续 / 取消 / 重试 / 立即运行） |
| `goal` | 目标：带指标（`metrics`）和 `detail`，其余同 `job` |
| `workflow` | 工作流：带步骤状态（`steps`），其余同 `job` |
| `computer` | computer use 状态卡：现在是不是正在操作电脑、在操作什么、还能不能停 |
| `schedule` | 定时任务：cron、下次 / 上次运行、启用开关、立即运行、编辑 |
| `dispatch` | 子代理任务分发和回调：任务状态、回调摘要、取消 / 重试 |
| `qa` | 问答卡：选项 + 自由输入；已答或跳过后只显示结果 |
| `slash` | 斜杠命令回执卡：命令发出后展示命令名、参数、状态和输出 |
| `delivery` | 交付卡片：把附件、图片和文件产物条目收成一张卡，条目带稳定 `id` |
| `connect` | MCP、插件和外部连接：按类型出标签，连接 / 断开 |

完整字段见 `src/schema.js` 的 JSDoc typedef，或 `types/schema.d.ts`。

## 动作

渲染器不自己改数据，只抛动作：

| type | 触发 |
|---|---|
| `ask.answer` | 审批卡的允许 / 拒绝，`value` 为 `allow` / `deny` |
| `choice.pick` | 选中选项，`value` 为选项文字 |
| `plan.start` / `plan.edit` | 计划卡片 |
| `memory.undo` | 撤销记忆写入 |
| `artifact.open` | 打开文件产物 |
| `code.copy` | 复制代码，`text` 是要复制的文本 |
| `link.open` | 点击搜索结果，`url` 是地址 |
| `tool.toggle` | 展开 / 收起工具调用 |
| `thinking.toggle` | 展开 / 收起推理文本 |
| `agent.select` | 点子代理列表里的一条，`value` 是它的 `id` |
| `action` | 总结和异常提示上的自定义按钮，`label` 是按钮文字 |
| `job.control` / `goal.control` / `workflow.control` | 长任务的独立控制，`value` 为 `pause` / `resume` / `cancel` / `retry` / `run` |
| `job.toggle` / `goal.toggle` / `workflow.toggle` | 展开 / 收起持续输出 |
| `job.action` / `goal.action` / `workflow.action` | 完成通知上的自定义按钮，`label` 是按钮文字 |
| `computer.stop` | 停止操作电脑 |
| `schedule.toggle` | 启用 / 停用一条定时任务，`value` 是任务 `id`，`text` 是目标状态 `on` / `off` |
| `schedule.run` / `schedule.edit` | 立即运行 / 编辑，`value` 是任务 `id` |
| `dispatch.cancel` / `dispatch.retry` | 取消 / 重试一条派出去的任务，`value` 是任务 `id` |
| `qa.answer` / `qa.skip` | 回答 / 跳过问答卡，`value` 是回答内容 |
| `delivery.open` | 打开交付条目，`value` 是条目 `id`，`label` 是文件名 |
| `connect.toggle` | 连接 / 断开，`value` 是条目 `id`，`text` 是目标状态 `on` / `off`；首击即锁定，宿主重绘本卡时解锁 |

审批、选项、记忆这类卡片会先在本地换成结果态（已允许、已拒绝、已撤销），宿主拿到动作后可以重绘覆盖；长任务和 computer use 的控制按钮则等宿主确认后才结算。

## Markdown

`text` 消息默认按 Markdown 渲染，正文会拆成本包已有的形态（段落、标题、列表、表格、引用、代码块），附件照常显示。

```js
const stream = createStream(el);                          // 默认解析
const plain = createStream(el, { markdown: false });      // 纯文本
const custom = createStream(el, { textRenderer: (item, ctx) => … });  // 完全接管
```

用 `renderMessage` 时同理：默认解析，`ctx.textRenderer = renderPlainText` 换回纯文本。

- **安全**：原始 HTML 一律当文本显示，不解析；链接只放行 `http` / `https` / `mailto`，图片只放行 `http` / `https` / `data:image`；代码块高亮由 Prism 负责，它自己会转义。
- **高亮范围**：只带 Prism 核心自带的语言（markup / css / clike / javascript 及其别名）。要更多语言，宿主自己 `import "prismjs/components/prism-python.js"`，这里每次高亮都现读 `Prism.languages`。
- **流式**：增量阶段走纯文本（快），`finish()` 时自动重绘成 Markdown；控制器的 `node` 是 getter，始终指向最新节点。
- **单独渲染**：`claw-messages/markdown` 仍导出 `renderMarkdown(text, ctx, item)` 与 `createMarkdownTextRenderer()`，给不走 `createStream` 的场合用。

## 主题

类名统一 `cm-` 前缀，主题变量统一 `--cm-` 前缀。默认深色，`.cm-root[data-theme="light"]` 覆盖浅色。宿主可以在 `.cm-root` 或更上层覆盖任意一个变量。

终端输出（`--cm-term-*`）始终深色，不随主题变。

## 组件测试页

`demo/index.html` 把全部 kind 摆出来，并接上动作日志、流式演示、主题切换、Markdown 开关和 JSON 试渲染，双击即可打开（不需要起服务）。

```bash
npm run demo        # 改完 src/ 后重新生成 demo/bundle.js
npm run demo:serve  # 起本地服务（默认 127.0.0.1:5173，只服务 demo/ 与 src/）
```

页面直接消费 `src/`，所以改完源码要重新打包；`demo/` 不进发布包（`files` 只含 `src` 与 `types`）。不想起服务也可以直接双击 `demo/index.html`。

## 开发

```bash
npm test          # node --test，不需要浏览器
npm run types     # tsc -p jsconfig.json（checkJs）
```

`types/` 是由 JSDoc 生成的声明文件，改完源码后重新生成：

```bash
tsc -p jsconfig.json --noEmit false --declaration --emitDeclarationOnly --rootDir src --outDir types
```
