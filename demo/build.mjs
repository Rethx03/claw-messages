import { build } from "esbuild";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * 打包测试页入口。页面用 file:// 直接打开，所以要打成单个 IIFE，
 * 不能靠浏览器原生 ESM（prismjs 是 CJS）。
 */

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(dir, "..");

await build({
  absWorkingDir: root,
  entryPoints: ["demo/entry.js"],
  bundle: true,
  format: "iife",
  outfile: "demo/bundle.js",
  logLevel: "warning",
});

console.log("已生成 demo/bundle.js，用浏览器打开 demo/index.html 即可。");
