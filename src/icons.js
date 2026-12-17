/**
 * 图标：14×14 网格、1.3 描边、圆角端点，全部内联 SVG。
 * 宿主可以用 createStream 的 icons 选项覆盖或新增。
 */

/**
 * @param {string} body
 * @param {{ size?: number }} [extra]
 */
const svg = (body, extra) =>
  `<svg width="${(extra && extra.size) || 14}" height="${(extra && extra.size) || 14}" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

/** @type {Record<string, string>} */
export const ICONS = {
  read: svg('<path d="M3.5 2h4.2L11 5.3V12H3.5V2Z"/><path d="M7.5 2v3.5H11"/>'),
  write: svg('<path d="M2.5 11.5h9"/><path d="M8.8 2.6 3.6 7.8l-.5 2.6 2.6-.5 5.2-5.2a1.3 1.3 0 0 0-2.1-2.1Z"/>'),
  exec: svg('<rect x="2" y="3" width="10" height="8" rx="1.6"/><path d="M4.6 6.1 6.2 7.5 4.6 8.9M7.4 9h2"/>'),
  web: svg('<circle cx="7" cy="7" r="4.8"/><path d="M2.2 7h9.6M7 2.2c1.4 1.4 1.4 8.2 0 9.6M7 2.2c-1.4 1.4-1.4 8.2 0 9.6"/>'),
  shot: svg('<path d="M2 4.5V3a1 1 0 0 1 1-1h1.5M9.5 2H11a1 1 0 0 1 1 1v1.5M12 9.5V11a1 1 0 0 1-1 1H9.5M4.5 12H3a1 1 0 0 1-1-1V9.5"/>'),
  clip: svg('<rect x="3.5" y="3.5" width="7" height="8.5" rx="1.3"/><path d="M5.5 3.5V2.6c0-.4.3-.7.7-.7h2.6c.4 0 .7.3.7.7v.9"/>'),
  agent: svg('<circle cx="7" cy="4.6" r="2.1"/><path d="M2.8 11.6c.5-2 2.1-3 4.2-3s3.7 1 4.2 3"/>'),
  win: svg('<rect x="2" y="3" width="10" height="8" rx="1.4"/><path d="M2 5.4h10"/>'),
  search: svg('<circle cx="6.2" cy="6.2" r="3.6"/><path d="M9 9l2.6 2.6"/>'),
  check: svg('<path d="M3 7.4 5.8 10 11 4.4"/>', { size: 14 }),
  alert: svg('<path d="M7 2.2 12.4 11.5H1.6L7 2.2Z"/><path d="M7 6v2.6M7 10.1v.1"/>'),
  stop: svg('<circle cx="7" cy="7" r="4.8"/><path d="M5.4 5.4h3.2v3.2H5.4z"/>'),
  clock: svg('<circle cx="7" cy="7" r="4.8"/><path d="M7 4.4V7l1.8 1.2"/>'),
  bookmark: svg('<path d="M4 2.5h6v9l-3-2-3 2v-9Z"/>'),
  file: svg('<path d="M3.5 2h4.2L11 5.3V12H3.5V2Z"/><path d="M7.5 2v3.5H11"/>'),
  lock: svg('<rect x="3" y="6.2" width="8" height="5.6" rx="1.3"/><path d="M4.8 6.2V4.6a2.2 2.2 0 0 1 4.4 0v1.6"/>'),
  pet: svg('<path d="M7 2.4c2.5 0 4.4 1.9 4.4 4.4S9.5 11.6 7 11.6 2.6 9.3 2.6 6.8 4.5 2.4 7 2.4Z"/><path d="M5.5 6.5v.6M8.5 6.5v.6"/>'),
  cursor: svg('<path d="M3.6 2.4 10.2 7l-3 .7-1.3 3-2.3-8.3Z"/>'),
  system: svg('<rect x="3.6" y="3.6" width="6.8" height="6.8" rx="1.4"/><path d="M5.8 1.9v1.7M8.2 1.9v1.7M5.8 10.4v1.7M8.2 10.4v1.7M1.9 5.8h1.7M1.9 8.2h1.7M10.4 5.8h1.7M10.4 8.2h1.7"/>'),
  context: svg('<path d="M11.4 7a4.4 4.4 0 1 1-1.3-3.1"/><path d="M11.5 2.2v2.5H9"/>'),
  pause: svg('<path d="M5.2 3v8M8.8 3v8"/>'),
  play: svg('<path d="M4.6 2.8v8.4L11 7 4.6 2.8Z"/>'),
  retry: svg('<path d="M2.6 7a4.4 4.4 0 1 0 1.3-3.1"/><path d="M2.5 2.2v2.5H5"/>'),
  target: svg('<circle cx="7" cy="7" r="4.8"/><circle cx="7" cy="7" r="1.9"/>'),
  flow: svg('<circle cx="3.4" cy="3.6" r="1.6"/><circle cx="10.6" cy="10.4" r="1.6"/><path d="M5 3.6h2.4a2 2 0 0 1 2 2v3.2"/>'),
  plug: svg('<path d="M5 2v3M9 2v3"/><path d="M3.4 5h7.2v2.6a3.6 3.6 0 0 1-7.2 0V5Z"/><path d="M7 11.2v.8"/>'),
  box: svg('<path d="M7 1.9 11.6 4.3v5.4L7 12.1 2.4 9.7V4.3L7 1.9Z"/><path d="M2.4 4.3 7 6.7l4.6-2.4M7 6.7v5.4"/>'),
  chat: svg('<path d="M2.4 3.2h9.2v6.2H6.4l-2.8 2.4V9.4h-1.2V3.2Z"/>'),
  slash: svg('<path d="M8.8 2.2 5.2 11.8"/>'),
};

/** 展开/收起箭头。 */
export const CHEVRON =
  '<svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.25 4.75 6 7.5l2.75-2.75" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** 附件与引用的移除按钮。 */
export const X_ICON =
  '<svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true"><path d="M1.75 1.75l4.5 4.5M6.25 1.75l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';

/** 工具调用状态 → 胶囊文案与色调。 */
export const STATUS = {
  run: { label: "进行中", tone: "run" },
  ok: { label: "完成", tone: "ok" },
  fail: { label: "失败", tone: "fail" },
  ask: { label: "等确认", tone: "ask" },
  idle: { label: "已取消", tone: "idle" },
};

/** 长任务状态 → 胶囊文案与色调（job / goal / workflow / dispatch / schedule 共用）。 */
export const RUN_STATUS = /** @type {Record<string, { label: string, tone: string }>} */ ({
  queued: { label: "排队中", tone: "idle" },
  run: { label: "进行中", tone: "run" },
  paused: { label: "已暂停", tone: "ask" },
  ok: { label: "完成", tone: "ok" },
  fail: { label: "失败", tone: "fail" },
  idle: { label: "已取消", tone: "idle" },
});
