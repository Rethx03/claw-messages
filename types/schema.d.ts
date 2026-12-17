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
    /**
     * 缺省 pending；已开始或已完成时不再显示按钮
     */
    status?: "pending" | "started" | "done";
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
export type RunStatus = "queued" | "run" | "paused" | "ok" | "fail" | "idle";
export type RunProgress = {
    /**
     * 已完成量
     */
    value: number;
    /**
     * 总量，缺省按 100
     */
    max?: number;
    /**
     * 进度说明，例如「3 / 12」
     */
    label?: string;
};
export type RunNotice = {
    title: string;
    detail?: string;
    tone?: "" | "warn" | "fail";
    actions?: string[];
};
export type RunFields = {
    /**
     * 缺省 run
     */
    status?: RunStatus;
    progress?: RunProgress;
    /**
     * 持续输出的尾部内容
     */
    output?: string;
    /**
     * 结束时的通知
     */
    notice?: RunNotice;
    /**
     * 可用的独立控制（pause / resume / cancel / retry），缺省按 status 推导
     */
    controls?: string[];
    /**
     * 常驻显示的补充信息
     */
    meta?: string[];
    /**
     * 输出区是否展开
     */
    open?: boolean;
};
export type JobMessage = RunFields & {
    kind: "job";
    title: string;
    target?: string;
};
export type GoalMetric = {
    label: string;
    value: string;
    state?: ProgressState;
};
export type GoalMessage = RunFields & {
    kind: "goal";
    title: string;
    detail?: string;
    metrics?: GoalMetric[];
};
export type WorkflowMessage = RunFields & {
    kind: "workflow";
    title: string;
    steps?: ProgressStep[];
};
export type ComputerMessage = {
    kind: "computer";
    /**
     * 状态标题，例如「正在操作电脑」
     */
    title: string;
    /**
     * 正在操作的应用或窗口
     */
    app?: string;
    /**
     * 缺省 run
     */
    status?: ToolStatus;
    /**
     * 当前在做什么，或结束原因
     */
    note?: string;
    /**
     * 常驻显示的补充信息
     */
    meta?: string[];
};
export type ScheduleTask = {
    id: string;
    name: string;
    /**
     * 表达式或自然语言描述
     */
    cron: string;
    /**
     * 下次运行时间
     */
    next?: string;
    /**
     * 上次运行时间
     */
    last?: string;
    /**
     * 缺省 true
     */
    enabled?: boolean;
    /**
     * 上次运行的结果
     */
    status?: RunStatus;
};
export type ScheduleMessage = {
    kind: "schedule";
    title?: string;
    tasks: ScheduleTask[];
};
export type DispatchTask = {
    id: string;
    /**
     * 子代理名
     */
    agent?: string;
    task: string;
    state: RunStatus;
    /**
     * 回调结果摘要
     */
    callback?: string;
};
export type DispatchMessage = {
    kind: "dispatch";
    title?: string;
    tasks: DispatchTask[];
};
export type QaStatus = "pending" | "answered" | "skipped";
export type QaMessage = {
    kind: "qa";
    /**
     * 宿主关联键，原样随动作回传
     */
    id?: string;
    q: string;
    hint?: string;
    /**
     * 快捷选项
     */
    options?: string[];
    /**
     * 自由输入的占位文字
     */
    placeholder?: string;
    /**
     * 已回答的内容
     */
    answer?: string;
    /**
     * 缺省 pending；已答或跳过时不再显示输入
     */
    status?: QaStatus;
};
export type SlashMessage = {
    kind: "slash";
    /**
     * 命令名，例如「/compact」
     */
    name: string;
    /**
     * 参数
     */
    args?: string;
    /**
     * 命令说明
     */
    desc?: string;
    /**
     * 缺省 ok
     */
    status?: ToolStatus;
    /**
     * 命令输出
     */
    output?: string;
    /**
     * 补充说明
     */
    note?: string;
};
export type DeliveryItemKind = "att" | "image" | "artifact";
export type DeliveryItem = {
    /**
     * 稳定标识：同名文件可能来自不同目录，宿主靠它解析
     */
    id: string;
    kind: DeliveryItemKind;
    name: string;
    /**
     * 大小、格式等补充信息
     */
    meta?: string;
    /**
     * 图片地址
     */
    src?: string;
};
export type DeliveryMessage = {
    kind: "delivery";
    title?: string;
    summary?: string;
    items: DeliveryItem[];
};
export type ConnectType = "mcp" | "plugin" | "external";
export type ConnectState = "connected" | "connecting" | "disconnected" | "error";
export type ConnectEntry = {
    id: string;
    type: ConnectType;
    name: string;
    /**
     * 版本、账号、地址等
     */
    detail?: string;
    /**
     * 缺省 disconnected
     */
    state?: ConnectState;
    /**
     * MCP 暴露的工具数
     */
    tools?: number;
};
export type ConnectMessage = {
    kind: "connect";
    title?: string;
    entries: ConnectEntry[];
};
export type Message = TextMessage | CodeMessage | ListMessage | TableMessage | QuoteMessage | ToolMessage | AskMessage | ChoiceMessage | PlanMessage | ThinkingMessage | ProgressMessage | SummaryMessage | ImageMessage | ArtifactMessage | MemoryMessage | NoticeMessage | AgentsMessage | JobMessage | GoalMessage | WorkflowMessage | ComputerMessage | ScheduleMessage | DispatchMessage | QaMessage | SlashMessage | DeliveryMessage | ConnectMessage;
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
