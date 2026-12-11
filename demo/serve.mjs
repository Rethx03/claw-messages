import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * 测试页的本地静态服务器。只监听 127.0.0.1，只服务 demo/ 与 src/，
 * 这样页面引用的 ../src/styles.css 能解析到，又不会把 node_modules 暴露出去。
 */

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(dir, "..");
const port = Number(process.env.PORT) || 5173;
const allowed = new Set(["demo", "src"]);

/** @type {Record<string, string>} */
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname);
  } catch {
    res.writeHead(400, { "content-type": "text/plain; charset=utf-8" }).end("bad request");
    return;
  }

  if (pathname.endsWith("/")) pathname += "index.html";

  const file = path.join(root, path.normalize(pathname));
  const relative = path.relative(root, file);
  const top = relative.split(path.sep)[0];

  // 不允许跳出包根目录，也不服务 demo/ 与 src/ 之外的东西。
  if (relative.startsWith("..") || path.isAbsolute(relative) || !allowed.has(top)) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("not found");
    return;
  }

  fs.readFile(file, (error, data) => {
    if (error) {
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("not found");
      return;
    }
    res.writeHead(200, {
      "content-type": TYPES[path.extname(file)] || "application/octet-stream",
      "cache-control": "no-store",
    });
    res.end(data);
  });
});

server.listen(port, "127.0.0.1", () => {
  console.log(`组件测试页已启动：http://127.0.0.1:${port}/demo/index.html`);
  console.log("按 Ctrl+C 结束。");
});
