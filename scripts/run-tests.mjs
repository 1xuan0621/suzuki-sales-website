import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const suites = {
  unit: {
    prices: "tests/prices.test.ts",
    promotions: "tests/promotions.test.mjs",
  },
  browser: {
    http: "tests/browser/http.spec.ts",
    contact: "tests/browser/contact.spec.ts",
    loan: "tests/browser/loan.spec.ts",
  },
};

const [kind, ...args] = process.argv.slice(2);
const suite = suites[kind];
if (!suite) {
  console.error("請指定 unit 或 browser。");
  process.exit(1);
}

const listOnly = args.includes("--list");
const scopes = [...new Set(args.filter((arg) => arg !== "--list"))];
if ((!scopes.length && !listOnly) || scopes.some((scope) => !Object.hasOwn(suite, scope))) {
  console.error(`請明確指定受影響範圍：${Object.keys(suite).join(" / ")}；不會預設跑全套。`);
  console.error(`用法：npm ${kind === "unit" ? "test" : "run test:browser"} -- <範圍> [其他範圍]；--list 只列清單。`);
  process.exit(1);
}

const selected = (scopes.length ? scopes : Object.keys(suite)).map((scope) => suite[scope]);
if (kind === "unit" && listOnly) {
  console.log(selected.join("\n"));
  process.exit(0);
}

const require = createRequire(import.meta.url);
const command = kind === "unit"
  ? [require.resolve("tsx/cli"), "--test", ...selected]
  : [require.resolve("@playwright/test/cli"), "test", ...selected, ...(listOnly ? ["--list"] : [])];
const result = spawnSync(process.execPath, command, { stdio: "inherit" });
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
