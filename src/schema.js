/**
 * 消息 schema —— 包与运行时之间的契约。
 *
 * 运行时（electron/harness、agent/tools）产出 Message，
 * 本包只负责把它渲染成 DOM。两边各自演化，只要 schema 不变就互不影响。
 */

/**
 * @typedef {"image" | "file"} AttachmentKind
 *
 * @typedef {Object} Attachment
 * @property {AttachmentKind} kind
 * @property {string} name
 * @property {string} [size]
 * @property {string} [src] 图片的 data URL 或可加载地址
 *
 * @typedef {"user" | "bot"} Role
 *
 * @typedef {Object} TextMessage
 * @property {"text"} kind
 * @property {Role} role
 * @property {string} [text]
 * @property {Attachment[]} [atts]
 *
 * @typedef {Object} CodeMessage
 * @property {"code"} kind
 * @property {string} lang
 * @property {string} code
 *
 * @typedef {Object} ListMessage
 * @property {"list"} kind
 * @property {string[]} items
 * @property {boolean} [ordered]
 *
 * @typedef {Object} TableMessage
 * @property {"table"} kind
 * @property {string[]} head
 * @property {string[][]} rows
 *
 * @typedef {Object} QuoteMessage
 * @property {"quote"} kind
 * @property {string} text
 *
 * @typedef {"run" | "ok" | "fail" | "ask" | "idle"} ToolStatus
 *
 * @typedef {Object} DiffLine
 * @property {"ctx" | "add" | "del"} kind
 * @property {string} text
 *
 * @typedef {Object} TermLine
 * @property {string} text
 * @property {boolean} [err]
 *
 * @typedef {Object} SearchResult
 * @property {string} title
 * @property {string} host
 * @property {string} [url]
 *
 * @typedef {Object} ToolMessage
 * @property {"tool"} kind
 * @property {string} action 中文动词，例如「读取文件」
 * @property {string} icon 图标名，见 ICONS
 * @property {string} target
 * @property {ToolStatus} status
 * @property {string[]} [meta] 标题下方的补充信息短语，例如 ["退出码 1", "已截断"]
 * @property {string} [input]
 * @property {string} [output]
 * @property {DiffLine[]} [diff]
 * @property {TermLine[]} [term]
 * @property {SearchResult[]} [results]
 * @property {string} [note] 展开后显示的补充说明，例如中止原因
 *
 * @typedef {"pending" | "allowed" | "denied"} AskStatus
 *
 * @typedef {Object} AskMessage
 * @property {"ask"} kind
 * @property {string} [id] 宿主关联键，例如审批 requestId；原样随动作回传
 * @property {string} [capability] 能力类型标签，例如「运行命令」；不能叫 kind，那是判别字段
 * @property {string} title
 * @property {string} [body]
 * @property {string} [target]
 * @property {string} [preview] 内容预览，等宽显示
 * @property {number} [length] 内容总字符数，与 preview 配合显示计数
 * @property {string} [cwd] 工作目录
 * @property {string} [operation] 操作类型，例如「读取」「写入」
 * @property {number} [queued] 队列里还有多少个请求在等待
 * @property {boolean} [danger]
 * @property {string} [hint]
 * @property {AskStatus} [status] 缺省 pending；已决时不再显示按钮
 * @property {string} [by] 决策来源，例如「策略」「自动审阅」「你」
 * @property {string} [reason] 决策理由
 *
 * @typedef {Object} ChoiceMessage
 * @property {"choice"} kind
 * @property {string} q
 * @property {string[]} options
 *
 * @typedef {Object} PlanMessage
 * @property {"plan"} kind
 * @property {string} title
 * @property {string[]} steps
 * @property {"pending" | "started" | "done"} [status] 缺省 pending；已开始或已完成时不再显示按钮
 *
 * @typedef {Object} ThinkingMessage
 * @property {"thinking"} kind
 * @property {string} [text] 推理文本，展开后显示
 * @property {string} [label] 标题文字，缺省「正在思考」/「已思考」
 * @property {boolean} [done] 是否已结束思考
 * @property {boolean} [open] 是否展开推理文本
 *
 * @typedef {"done" | "run" | "fail" | "todo"} ProgressState
 *
 * @typedef {Object} ProgressStep
 * @property {string} text
 * @property {ProgressState} state
 *
 * @typedef {Object} ProgressMessage
 * @property {"progress"} kind
 * @property {string} title
 * @property {ProgressStep[]} steps
 *
 * @typedef {Object} SummaryFile
 * @property {string} path
 * @property {string} delta
 * @property {"add" | "del"} [kind]
 *
 * @typedef {Object} SummaryMessage
 * @property {"summary"} kind
 * @property {string} title
 * @property {string[]} [stats]
 * @property {SummaryFile[]} [files]
 * @property {string[]} [actions]
 *
 * @typedef {Object} ImageMessage
 * @property {"image"} kind
 * @property {string} src
 * @property {string} [caption]
 *
 * @typedef {Object} ArtifactMessage
 * @property {"artifact"} kind
 * @property {string} name
 * @property {string} meta
 *
 * @typedef {Object} MemoryMessage
 * @property {"memory"} kind
 * @property {string} text
 *
 * @typedef {Object} NoticeMessage
 * @property {"notice"} kind
 * @property {string} title
 * @property {string} [detail]
 * @property {"" | "warn" | "fail"} [tone]
 * @property {string[]} [actions]
 *
 * @typedef {"running" | "idle" | "closed"} AgentState
 *
 * @typedef {Object} AgentItem
 * @property {string} id
 * @property {string} [name] 显示名，缺省用 id
 * @property {AgentState} state
 * @property {string} [task] 任务描述
 * @property {string} [role] 角色
 *
 * @typedef {Object} AgentsMessage
 * @property {"agents"} kind
 * @property {string} [title]
 * @property {AgentItem[]} agents
 *
 * @typedef {"queued" | "run" | "paused" | "ok" | "fail" | "idle"} RunStatus
 *
 * @typedef {Object} RunProgress
 * @property {number} value 已完成量
 * @property {number} [max] 总量，缺省按 100
 * @property {string} [label] 进度说明，例如「3 / 12」
 *
 * @typedef {Object} RunNotice 完成通知
 * @property {string} title
 * @property {string} [detail]
 * @property {"" | "warn" | "fail"} [tone]
 * @property {string[]} [actions]
 *
 * @typedef {Object} RunFields 长任务的公共字段：持续输出、进度、完成通知、独立控制
 * @property {RunStatus} [status] 缺省 run
 * @property {RunProgress} [progress]
 * @property {string} [output] 持续输出的尾部内容
 * @property {RunNotice} [notice] 结束时的通知
 * @property {string[]} [controls] 可用的独立控制（pause / resume / cancel / retry），缺省按 status 推导
 * @property {string[]} [meta] 常驻显示的补充信息
 * @property {boolean} [open] 输出区是否展开
 *
 * @typedef {RunFields & { kind: "job", title: string, target?: string }} JobMessage
 *
 * @typedef {Object} GoalMetric
 * @property {string} label
 * @property {string} value
 * @property {ProgressState} [state]
 *
 * @typedef {RunFields & { kind: "goal", title: string, detail?: string, metrics?: GoalMetric[] }} GoalMessage
 *
 * @typedef {RunFields & { kind: "workflow", title: string, steps?: ProgressStep[] }} WorkflowMessage
 *
 * @typedef {Object} ComputerMessage
 * @property {"computer"} kind
 * @property {string} title 状态标题，例如「正在操作电脑」
 * @property {string} [app] 正在操作的应用或窗口
 * @property {ToolStatus} [status] 缺省 run
 * @property {string} [note] 当前在做什么，或结束原因
 * @property {string[]} [meta] 常驻显示的补充信息
 *
 * @typedef {Object} ScheduleTask
 * @property {string} id
 * @property {string} name
 * @property {string} cron 表达式或自然语言描述
 * @property {string} [next] 下次运行时间
 * @property {string} [last] 上次运行时间
 * @property {boolean} [enabled] 缺省 true
 * @property {RunStatus} [status] 上次运行的结果
 *
 * @typedef {Object} ScheduleMessage
 * @property {"schedule"} kind
 * @property {string} [title]
 * @property {ScheduleTask[]} tasks
 *
 * @typedef {Object} DispatchTask
 * @property {string} id
 * @property {string} [agent] 子代理名
 * @property {string} task
 * @property {RunStatus} state
 * @property {string} [callback] 回调结果摘要
 *
 * @typedef {Object} DispatchMessage
 * @property {"dispatch"} kind
 * @property {string} [title]
 * @property {DispatchTask[]} tasks
 *
 * @typedef {"pending" | "answered" | "skipped"} QaStatus
 *
 * @typedef {Object} QaMessage
 * @property {"qa"} kind
 * @property {string} [id] 宿主关联键，原样随动作回传
 * @property {string} q
 * @property {string} [hint]
 * @property {string[]} [options] 快捷选项
 * @property {string} [placeholder] 自由输入的占位文字
 * @property {string} [answer] 已回答的内容
 * @property {QaStatus} [status] 缺省 pending；已答或跳过时不再显示输入
 *
 * @typedef {Object} SlashMessage 命令发出后的结果卡
 * @property {"slash"} kind
 * @property {string} name 命令名，例如「/compact」
 * @property {string} [args] 参数
 * @property {string} [desc] 命令说明
 * @property {ToolStatus} [status] 缺省 ok
 * @property {string} [output] 命令输出
 * @property {string} [note] 补充说明
 *
 * @typedef {"att" | "image" | "artifact"} DeliveryItemKind
 *
 * @typedef {Object} DeliveryItem
 * @property {string} id 稳定标识：同名文件可能来自不同目录，宿主靠它解析
 * @property {DeliveryItemKind} kind
 * @property {string} name
 * @property {string} [meta] 大小、格式等补充信息
 * @property {string} [src] 图片地址
 *
 * @typedef {Object} DeliveryMessage
 * @property {"delivery"} kind
 * @property {string} [title]
 * @property {string} [summary]
 * @property {DeliveryItem[]} items
 *
 * @typedef {"mcp" | "plugin" | "external"} ConnectType
 *
 * @typedef {"connected" | "connecting" | "disconnected" | "error"} ConnectState
 *
 * @typedef {Object} ConnectEntry
 * @property {string} id
 * @property {ConnectType} type
 * @property {string} name
 * @property {string} [detail] 版本、账号、地址等
 * @property {ConnectState} [state] 缺省 disconnected
 * @property {number} [tools] MCP 暴露的工具数
 *
 * @typedef {Object} ConnectMessage
 * @property {"connect"} kind
 * @property {string} [title]
 * @property {ConnectEntry[]} entries
 *
 * @typedef {TextMessage | CodeMessage | ListMessage | TableMessage | QuoteMessage
 *   | ToolMessage | AskMessage | ChoiceMessage | PlanMessage | ThinkingMessage
 *   | ProgressMessage | SummaryMessage | ImageMessage | ArtifactMessage
 *   | MemoryMessage | NoticeMessage | AgentsMessage
 *   | JobMessage | GoalMessage | WorkflowMessage | ComputerMessage
 *   | ScheduleMessage | DispatchMessage | QaMessage | SlashMessage
 *   | DeliveryMessage | ConnectMessage} Message
 */

/** 所有支持的 kind。 */
export const KINDS = [
  "text",
  "code",
  "list",
  "table",
  "quote",
  "tool",
  "ask",
  "choice",
  "plan",
  "thinking",
  "progress",
  "summary",
  "image",
  "artifact",
  "memory",
  "notice",
  "agents",
  "job",
  "goal",
  "workflow",
  "computer",
  "schedule",
  "dispatch",
  "qa",
  "slash",
  "delivery",
  "connect",
];

/**
 * @param {unknown} v
 * @returns {v is Record<string, any>}
 */
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);

/** @param {unknown} v */
const isString = (v) => typeof v === "string";

/** @param {unknown} v */
const isBoolean = (v) => typeof v === "boolean";

/**
 * 字段类型检查器。渲染器会直接遍历这些字段，
 * 所以类型不对必须在校验阶段拦下，否则一条坏消息会炸掉整条流。
 *
 * @type {Record<string, { test: (v: unknown) => boolean, label: string }>}
 */
const TYPES = {
  string: { test: isString, label: "字符串" },
  number: { test: (v) => typeof v === "number" && Number.isFinite(v), label: "数字" },
  boolean: { test: isBoolean, label: "布尔值" },
  role: { test: (v) => v === "user" || v === "bot", label: "user 或 bot" },
  toolStatus: {
    test: (v) => ["run", "ok", "fail", "ask", "idle"].includes(String(v)),
    label: "run / ok / fail / ask / idle",
  },
  askStatus: {
    test: (v) => ["pending", "allowed", "denied"].includes(String(v)),
    label: "pending / allowed / denied",
  },
  tone: { test: (v) => ["", "warn", "fail"].includes(String(v)), label: '"" / warn / fail' },
  stringArray: { test: (v) => Array.isArray(v) && v.every(isString), label: "字符串数组" },
  stringMatrix: {
    test: (v) => Array.isArray(v) && v.every((row) => Array.isArray(row) && row.every(isString)),
    label: "字符串二维数组",
  },
  attachmentArray: {
    test: (v) =>
      Array.isArray(v) &&
      v.every(
        (a) =>
          isRecord(a) &&
          ["image", "file"].includes(String(a.kind)) &&
          isString(a.name) &&
          (a.size === undefined || isString(a.size)) &&
          (a.src === undefined || isString(a.src)),
      ),
    label: "{kind: image|file, name} 数组",
  },
  diffArray: {
    test: (v) =>
      Array.isArray(v) &&
      v.every(
        (d) => isRecord(d) && ["ctx", "add", "del"].includes(String(d.kind)) && isString(d.text),
      ),
    label: "{kind: ctx|add|del, text} 数组",
  },
  termArray: {
    test: (v) =>
      Array.isArray(v) &&
      v.every((t) => isRecord(t) && isString(t.text) && (t.err === undefined || isBoolean(t.err))),
    label: "{text, err?} 数组",
  },
  resultArray: {
    test: (v) =>
      Array.isArray(v) &&
      v.every(
        (r) =>
          isRecord(r) &&
          isString(r.title) &&
          isString(r.host) &&
          (r.url === undefined || isString(r.url)),
      ),
    label: "{title, host, url?} 数组",
  },
  stepArray: {
    test: (v) =>
      Array.isArray(v) &&
      v.every(
        (s) =>
          isRecord(s) &&
          isString(s.text) &&
          ["done", "run", "fail", "todo"].includes(String(s.state)),
      ),
    label: "{text, state: done|run|fail|todo} 数组",
  },
  summaryFileArray: {
    test: (v) =>
      Array.isArray(v) &&
      v.every(
        (f) =>
          isRecord(f) &&
          isString(f.path) &&
          isString(f.delta) &&
          (f.kind === undefined || ["add", "del"].includes(String(f.kind))),
      ),
    label: "{path, delta, kind?} 数组",
  },
  agentArray: {
    test: (v) =>
      Array.isArray(v) &&
      v.every(
        (a) =>
          isRecord(a) &&
          isString(a.id) &&
          ["running", "idle", "closed"].includes(String(a.state)) &&
          (a.name === undefined || isString(a.name)) &&
          (a.task === undefined || isString(a.task)) &&
          (a.role === undefined || isString(a.role)),
      ),
    label: "{id, state: running|idle|closed} 数组",
  },
  runStatus: {
    test: (v) => ["queued", "run", "paused", "ok", "fail", "idle"].includes(String(v)),
    label: "queued / run / paused / ok / fail / idle",
  },
  planStatus: {
    test: (v) => ["pending", "started", "done"].includes(String(v)),
    label: "pending / started / done",
  },
  qaStatus: {
    test: (v) => ["pending", "answered", "skipped"].includes(String(v)),
    label: "pending / answered / skipped",
  },
  progressObject: {
    test: (v) =>
      isRecord(v) &&
      typeof v.value === "number" &&
      Number.isFinite(v.value) &&
      (v.max === undefined || (typeof v.max === "number" && Number.isFinite(v.max))) &&
      (v.label === undefined || isString(v.label)),
    label: "{value, max?, label?}",
  },
  noticeObject: {
    test: (v) =>
      isRecord(v) &&
      isString(v.title) &&
      (v.detail === undefined || isString(v.detail)) &&
      (v.tone === undefined || ["", "warn", "fail"].includes(String(v.tone))) &&
      (v.actions === undefined || (Array.isArray(v.actions) && v.actions.every(isString))),
    label: "{title, detail?, tone?, actions?}",
  },
  scheduleTaskArray: {
    test: (v) =>
      Array.isArray(v) &&
      v.every(
        (t) =>
          isRecord(t) &&
          isString(t.id) &&
          isString(t.name) &&
          isString(t.cron) &&
          (t.next === undefined || isString(t.next)) &&
          (t.last === undefined || isString(t.last)) &&
          (t.enabled === undefined || isBoolean(t.enabled)) &&
          (t.status === undefined ||
            ["queued", "run", "paused", "ok", "fail", "idle"].includes(String(t.status))),
      ),
    label: "{id, name, cron, next?, last?, enabled?, status?} 数组",
  },
  dispatchTaskArray: {
    test: (v) =>
      Array.isArray(v) &&
      v.every(
        (t) =>
          isRecord(t) &&
          isString(t.id) &&
          isString(t.task) &&
          ["queued", "run", "paused", "ok", "fail", "idle"].includes(String(t.state)) &&
          (t.agent === undefined || isString(t.agent)) &&
          (t.callback === undefined || isString(t.callback)),
      ),
    label: "{id, task, state, agent?, callback?} 数组",
  },
  goalMetricArray: {
    test: (v) =>
      Array.isArray(v) &&
      v.every(
        (m) =>
          isRecord(m) &&
          isString(m.label) &&
          isString(m.value) &&
          (m.state === undefined || ["done", "run", "fail", "todo"].includes(String(m.state))),
      ),
    label: "{label, value, state?} 数组",
  },
  deliveryItemArray: {
    test: (v) =>
      Array.isArray(v) &&
      v.every(
        (i) =>
          isRecord(i) &&
          isString(i.id) &&
          ["att", "image", "artifact"].includes(String(i.kind)) &&
          isString(i.name) &&
          (i.meta === undefined || isString(i.meta)) &&
          (i.src === undefined || isString(i.src)),
      ),
    label: "{id, kind: att|image|artifact, name, meta?, src?} 数组",
  },
  connectEntryArray: {
    test: (v) =>
      Array.isArray(v) &&
      v.every(
        (e) =>
          isRecord(e) &&
          isString(e.id) &&
          ["mcp", "plugin", "external"].includes(String(e.type)) &&
          isString(e.name) &&
          (e.detail === undefined || isString(e.detail)) &&
          (e.state === undefined ||
            ["connected", "connecting", "disconnected", "error"].includes(String(e.state))) &&
          (e.tools === undefined || (typeof e.tools === "number" && Number.isFinite(e.tools))),
      ),
    label: "{id, type: mcp|plugin|external, name, detail?, state?, tools?} 数组",
  },
};

/**
 * 长任务（job / goal / workflow）的公共字段规格。
 * @type {Record<string, { type: keyof typeof TYPES, required?: boolean }>}
 */
const RUN_SPEC = {
  title: { type: "string", required: true },
  status: { type: "runStatus" },
  progress: { type: "progressObject" },
  output: { type: "string" },
  notice: { type: "noticeObject" },
  controls: { type: "stringArray" },
  meta: { type: "stringArray" },
  open: { type: "boolean" },
};

/**
 * 每种 kind 的字段规格。required 缺省为可选。
 * 校验覆盖「必填 + 类型 + 枚举」，与渲染器的遍历方式一一对应。
 *
 * @type {Record<string, Record<string, { type: keyof typeof TYPES, required?: boolean }>>}
 */
const SPEC = {
  text: {
    role: { type: "role" },
    text: { type: "string" },
    atts: { type: "attachmentArray" },
  },
  code: {
    lang: { type: "string", required: true },
    code: { type: "string", required: true },
  },
  list: {
    items: { type: "stringArray", required: true },
    ordered: { type: "boolean" },
  },
  table: {
    head: { type: "stringArray", required: true },
    rows: { type: "stringMatrix", required: true },
  },
  quote: {
    text: { type: "string", required: true },
  },
  tool: {
    action: { type: "string", required: true },
    icon: { type: "string", required: true },
    target: { type: "string", required: true },
    status: { type: "toolStatus", required: true },
    meta: { type: "stringArray" },
    input: { type: "string" },
    output: { type: "string" },
    diff: { type: "diffArray" },
    term: { type: "termArray" },
    results: { type: "resultArray" },
    note: { type: "string" },
  },
  ask: {
    id: { type: "string" },
    capability: { type: "string" },
    title: { type: "string", required: true },
    body: { type: "string" },
    target: { type: "string" },
    preview: { type: "string" },
    length: { type: "number" },
    cwd: { type: "string" },
    operation: { type: "string" },
    queued: { type: "number" },
    danger: { type: "boolean" },
    hint: { type: "string" },
    status: { type: "askStatus" },
    by: { type: "string" },
    reason: { type: "string" },
  },
  choice: {
    q: { type: "string", required: true },
    options: { type: "stringArray", required: true },
  },
  plan: {
    title: { type: "string", required: true },
    steps: { type: "stringArray", required: true },
    status: { type: "planStatus" },
  },
  thinking: {
    text: { type: "string" },
    label: { type: "string" },
    done: { type: "boolean" },
    open: { type: "boolean" },
  },
  progress: {
    title: { type: "string", required: true },
    steps: { type: "stepArray", required: true },
  },
  summary: {
    title: { type: "string", required: true },
    stats: { type: "stringArray" },
    files: { type: "summaryFileArray" },
    actions: { type: "stringArray" },
  },
  image: {
    src: { type: "string", required: true },
    caption: { type: "string" },
  },
  artifact: {
    name: { type: "string", required: true },
    meta: { type: "string", required: true },
  },
  memory: {
    text: { type: "string", required: true },
  },
  notice: {
    title: { type: "string", required: true },
    detail: { type: "string" },
    tone: { type: "tone" },
    actions: { type: "stringArray" },
  },
  agents: {
    title: { type: "string" },
    agents: { type: "agentArray", required: true },
  },
  job: { ...RUN_SPEC, target: { type: "string" } },
  goal: { ...RUN_SPEC, detail: { type: "string" }, metrics: { type: "goalMetricArray" } },
  workflow: { ...RUN_SPEC, steps: { type: "stepArray" } },
  computer: {
    title: { type: "string", required: true },
    app: { type: "string" },
    status: { type: "toolStatus" },
    note: { type: "string" },
    meta: { type: "stringArray" },
  },
  schedule: {
    title: { type: "string" },
    tasks: { type: "scheduleTaskArray", required: true },
  },
  dispatch: {
    title: { type: "string" },
    tasks: { type: "dispatchTaskArray", required: true },
  },
  qa: {
    id: { type: "string" },
    q: { type: "string", required: true },
    hint: { type: "string" },
    options: { type: "stringArray" },
    placeholder: { type: "string" },
    answer: { type: "string" },
    status: { type: "qaStatus" },
  },
  slash: {
    name: { type: "string", required: true },
    args: { type: "string" },
    desc: { type: "string" },
    status: { type: "toolStatus" },
    output: { type: "string" },
    note: { type: "string" },
  },
  delivery: {
    title: { type: "string" },
    summary: { type: "string" },
    items: { type: "deliveryItemArray", required: true },
  },
  connect: {
    title: { type: "string" },
    entries: { type: "connectEntryArray", required: true },
  },
};

/**
 * 校验一条消息。运行时在入库或发往渲染层之前调用，
 * 把「字段写错」挡在 UI 之前，而不是渲染出一块空白。
 *
 * @param {unknown} message
 * @returns {{ ok: boolean, errors: string[] }}
 */
export function validateMessage(message) {
  /** @type {string[]} */
  const errors = [];

  if (!isRecord(message)) {
    return { ok: false, errors: ["消息必须是对象"] };
  }

  const m = /** @type {Record<string, unknown>} */ (message);
  const kind = m.kind;

  if (typeof kind !== "string" || !KINDS.includes(kind)) {
    return { ok: false, errors: ["未知的 kind：" + String(kind)] };
  }

  for (const [field, rule] of Object.entries(SPEC[kind])) {
    const value = m[field];
    if (value === undefined || value === null) {
      if (rule.required) errors.push("缺少字段 " + kind + "." + field);
      continue;
    }
    const check = TYPES[rule.type];
    if (!check.test(value)) errors.push("字段 " + kind + "." + field + " 应为" + check.label);
  }

  return { ok: errors.length === 0, errors };
}
