import test from "node:test";
import assert from "node:assert/strict";
import { validateMessage, KINDS } from "../src/schema.js";
import { SAMPLES } from "./samples.mjs";

test("样例覆盖了全部 kind", () => {
  const seen = new Set(SAMPLES.map((m) => m.kind));
  for (const kind of KINDS) assert.ok(seen.has(kind), "缺少样例：" + kind);
});

test("样例全部通过校验", () => {
  for (const m of SAMPLES) {
    const r = validateMessage(m);
    assert.equal(r.ok, true, `${m.kind} 校验失败：${r.errors.join("；")}`);
  }
});

test("非对象被拒绝", () => {
  assert.equal(validateMessage(null).ok, false);
  assert.equal(validateMessage("text").ok, false);
  assert.equal(validateMessage(42).ok, false);
});

test("未知 kind 被拒绝", () => {
  const r = validateMessage({ kind: "video" });
  assert.equal(r.ok, false);
  assert.match(r.errors[0], /未知的 kind/);
});

test("缺必填字段被拒绝", () => {
  const r = validateMessage({ kind: "tool", action: "读取文件" });
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes("tool.target")));
  assert.ok(r.errors.some((e) => e.includes("tool.status")));
  assert.ok(r.errors.some((e) => e.includes("tool.icon")));
});

test("tool.status 取值受控", () => {
  const bad = validateMessage({ kind: "tool", action: "a", icon: "read", target: "b", status: "done" });
  assert.equal(bad.ok, false);
  const good = validateMessage({ kind: "tool", action: "a", icon: "read", target: "b", status: "ok" });
  assert.equal(good.ok, true);
});

test("text.role 取值受控", () => {
  assert.equal(validateMessage({ kind: "text", role: "system" }).ok, false);
  assert.equal(validateMessage({ kind: "text", role: "bot" }).ok, true);
});

test("没有必填字段的 kind 可以只带 kind", () => {
  assert.equal(validateMessage({ kind: "text" }).ok, true);
  assert.equal(validateMessage({ kind: "thinking" }).ok, true);
});

test("渲染器会遍历的字段必须是对的类型", () => {
  const cases = [
    { kind: "list", items: 123 },
    { kind: "table", head: "x", rows: "y" },
    { kind: "progress", title: "t", steps: [{ text: "a", state: "bogus" }] },
    { kind: "tool", action: "a", icon: "read", target: "b", status: "ok", diff: [{ kind: "bogus", text: "x" }] },
    { kind: "tool", action: "a", icon: "read", target: "b", status: "ok", term: [{ err: true }] },
    { kind: "tool", action: "a", icon: "read", target: "b", status: "ok", results: [{ title: "t" }] },
    { kind: "tool", action: "a", icon: "read", target: "b", status: "ok", meta: [1, 2] },
    { kind: "text", role: "bot", atts: [{ kind: "video", name: "a.mp4" }] },
    { kind: "summary", title: "t", files: [{ path: "a", delta: "+1", kind: "mod" }] },
    { kind: "notice", title: "t", tone: "bogus" },
    { kind: "ask", title: "t", length: "3200" },
    { kind: "thinking", text: 42 },
  ];
  for (const c of cases) {
    const r = validateMessage(c);
    assert.equal(r.ok, false, `${JSON.stringify(c)} 本该被拦下`);
  }
});

test("类型错误会指出是哪个字段", () => {
  const r = validateMessage({ kind: "list", items: 123 });
  assert.ok(r.errors.some((e) => e.includes("list.items")));
});

test("ask.status 取值受控", () => {
  assert.equal(validateMessage({ kind: "ask", title: "t", status: "maybe" }).ok, false);
  assert.equal(validateMessage({ kind: "ask", title: "t", status: "denied" }).ok, true);
});

test("宿主自己的额外字段不影响校验", () => {
  const r = validateMessage({ kind: "notice", title: "t", requestId: "claw_req_9" });
  assert.equal(r.ok, true);
});
