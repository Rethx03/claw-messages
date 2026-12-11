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
 * @typedef {TextMessage | CodeMessage | ListMessage | TableMessage | QuoteMessage
 *   | ToolMessage | AskMessage | ChoiceMessage | PlanMessage | ThinkingMessage
 *   | ProgressMessage | SummaryMessage | ImageMessage | ArtifactMessage
 *   | MemoryMessage | NoticeMessage | AgentsMessage} Message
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
];

/** @param {unknown} v */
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
