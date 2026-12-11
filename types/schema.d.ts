/**
 * 消息 schema —— 包与运行时之间的契约。
 *
 * 运行时（electron/harness、agent/tools）产出 Message，
 * 本包只负责把它渲染成 DOM。两边各自演化，只要 schema 不变就互不影响。
 */
export type AttachmentKind = "image" | "file";
export type Attachment = {
    kind: AttachmentKind;
    name: string;
    size?: string;
    /**
     * 图片的 data URL 或可加载地址
     */
    src?: string;
};
export type Role = "user" | "bot";
export type TextMessage = {
    kind: "text";
    role: Role;
    text?: string;
    atts?: Attachment[];
};
export type CodeMessage = {
    kind: "code";
    lang: string;
    code: string;
};
export type ListMessage = {
    kind: "list";
    items: string[];
    ordered?: boolean;
};
export type TableMessage = {
    kind: "table";
    head: string[];
    rows: string[][];
};
export type QuoteMessage = {
    kind: "quote";
    text: string;
};
export type ToolStatus = "run" | "ok" | "fail" | "ask" | "idle";
export type DiffLine = {
    kind: "ctx" | "add" | "del";
    text: string;
};
export type TermLine = {
    text: string;
    err?: boolean;
};
export type SearchResult = {
    title: string;
    host: string;
    url?: string;
};
export type ToolMessage = {
    kind: "tool";
    /**
     * 中文动词，例如「读取文件」
     */
    action: string;
    /**
     * 图标名，见 ICONS
     */
    icon: string;
    target: string;
    status: ToolStatus;
    /**
     * 标题下方的补充信息短语，例如 ["退出码 1", "已截断"]
     */
    meta?: string[];
    input?: string;
    output?: string;
    diff?: DiffLine[];
    term?: TermLine[];
    results?: SearchResult[];
    /**
     * 展开后显示的补充说明，例如中止原因
     */
    note?: string;
};
export type AskStatus = "pending" | "allowed" | "denied";
export type AskMessage = {
    kind: "ask";
    /**
     * 宿主关联键，例如审批 requestId；原样随动作回传
     */
    id?: string;
    /**
     * 能力类型标签，例如「运行命令」；不能叫 kind，那是判别字段
     */
    capability?: string;
    title: string;
    body?: string;
    target?: string;
    /**
     * 内容预览，等宽显示
     */
    preview?: string;
    /**
     * 内容总字符数，与 preview 配合显示计数
     */
    length?: number;
    /**
     * 工作目录
     */
    cwd?: string;
    /**
     * 操作类型，例如「读取」「写入」
     */
    operation?: string;
    /**
     * 队列里还有多少个请求在等待
     */
    queued?: number;
    danger?: boolean;
    hint?: string;
    /**
     * 缺省 pending；已决时不再显示按钮
     */
    status?: AskStatus;
    /**
     * 决策来源，例如「策略」「自动审阅」「你」
     */
    by?: string;
    /**
     * 决策理由
     */
    reason?: string;
};
export type ChoiceMessage = {
    kind: "choice";
    q: string;
    options: string[];
};
export type PlanMessage = {
    kind: "plan";
    title: string;
    steps: string[];
};
export type ThinkingMessage = {
    kind: "thinking";
    /**
     * 推理文本，展开后显示
     */
    text?: string;
    /**
     * 标题文字，缺省「正在思考」/「已思考」
     */
    label?: string;
    /**
     * 是否已结束思考
     */
    done?: boolean;
    /**
     * 是否展开推理文本
     */
    open?: boolean;
};
export type ProgressState = "done" | "run" | "fail" | "todo";
export type ProgressStep = {
    text: string;
    state: ProgressState;
};
export type ProgressMessage = {
    kind: "progress";
    title: string;
    steps: ProgressStep[];
};
export type SummaryFile = {
    path: string;
    delta: string;
    kind?: "add" | "del";
};
export type SummaryMessage = {
    kind: "summary";
    title: string;
    stats?: string[];
    files?: SummaryFile[];
    actions?: string[];
};
export type ImageMessage = {
    kind: "image";
    src: string;
    caption?: string;
};
export type ArtifactMessage = {
    kind: "artifact";
    name: string;
    meta: string;
};
export type MemoryMessage = {
    kind: "memory";
    text: string;
};
export type NoticeMessage = {
    kind: "notice";
    title: string;
    detail?: string;
    tone?: "" | "warn" | "fail";
    actions?: string[];
};
export type AgentState = "running" | "idle" | "closed";
export type AgentItem = {
    id: string;
    /**
     * 显示名，缺省用 id
     */
    name?: string;
    state: AgentState;
    /**
     * 任务描述
     */
    task?: string;
    /**
     * 角色
     */
    role?: string;
};
export type AgentsMessage = {
    kind: "agents";
    title?: string;
    agents: AgentItem[];
};
export type Message = TextMessage | CodeMessage | ListMessage | TableMessage | QuoteMessage | ToolMessage | AskMessage | ChoiceMessage | PlanMessage | ThinkingMessage | ProgressMessage | SummaryMessage | ImageMessage | ArtifactMessage | MemoryMessage | NoticeMessage | AgentsMessage;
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
export declare const KINDS: string[];
/**
 * 校验一条消息。运行时在入库或发往渲染层之前调用，
 * 把「字段写错」挡在 UI 之前，而不是渲染出一块空白。
 *
 * @param {unknown} message
 * @returns {{ ok: boolean, errors: string[] }}
 */
export declare function validateMessage(message: unknown): {
    ok: boolean;
    errors: string[];
};
