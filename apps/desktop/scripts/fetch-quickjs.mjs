// Downloads the QuickJS-ng `qjs` program (renamed `tafrigh-qjs`, so it can't clash with a `qjs` the
// system has) the app bundles for yt-dlp's JavaScript needs, so
// YouTube works without Deno or Node. Usage: node scripts/fetch-quickjs.mjs [--target TRIPLE | --all]
//
// The program is saved as src-tauri/binaries/tafrigh-qjs-<target triple>[.exe], where Tauri's
// `externalBin` expects it, after its SHA-256 matches the one pinned here.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// yt-dlp needs QuickJS-ng 0.12.0 or newer to run its scripts without minutes of delay.
const VERSION = "v0.17.0";

const BUILDS = {
  "x86_64-unknown-linux-gnu": ["qjs-linux-x86_64", "0bfc02511a9f549c28b53880d988fc7cd5d361e90c5e8afdfcd7dc6774ceace5"],
  "aarch64-unknown-linux-gnu": ["qjs-linux-aarch64", "3372133484edf50a69f3c67903af41206d22a061e930e3cfb63269272ef56d2e"],
  "aarch64-apple-darwin": ["qjs-darwin-arm64", "8be3ddfe3397d2e692e4e1e8972ee9d032a0a580505d2f8b4ea528cf1b651c11"],
  "x86_64-apple-darwin": ["qjs-darwin-x86_64", "9e5e101b4fd13cda3204222ca9f8be35412c41dcdef3745829633b7a67245412"],
  "x86_64-pc-windows-msvc": ["qjs-windows-x86_64.exe", "2aeabf0092c3262d6b2609824418f7dd7ed1f1df939f73b2b15645230cac0d77"],
};

const binaries = join(dirname(fileURLToPath(import.meta.url)), "..", "src-tauri", "binaries");

function hostTriple() {
  const line = execFileSync("rustc", ["-vV"], { encoding: "utf8" })
    .split("\n")
    .find((text) => text.startsWith("host:"));
  return line.slice("host:".length).trim();
}

async function fetchBuild(triple) {
  const build = BUILDS[triple];
  if (!build) throw new Error(`no QuickJS-ng build for ${triple}; supported: ${Object.keys(BUILDS).join(", ")}`);
  const [asset, sha256] = build;
  const target = join(binaries, `tafrigh-qjs-${triple}${triple.includes("windows") ? ".exe" : ""}`);
  if (existsSync(target) && createHash("sha256").update(readFileSync(target)).digest("hex") === sha256) {
    console.log(`${target} is up to date`);
    return;
  }
  const url = `https://github.com/quickjs-ng/quickjs/releases/download/${VERSION}/${asset}`;
  console.log(`downloading ${url}`);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const actual = createHash("sha256").update(bytes).digest("hex");
  if (actual !== sha256) throw new Error(`${asset}: SHA-256 is ${actual}, expected ${sha256}`);
  mkdirSync(binaries, { recursive: true });
  writeFileSync(target, bytes);
  chmodSync(target, 0o755);
  console.log(`saved ${target}`);
}

const args = process.argv.slice(2);
const triples = args.includes("--all")
  ? Object.keys(BUILDS)
  : [args.includes("--target") ? args[args.indexOf("--target") + 1] : hostTriple()];
for (const triple of triples) await fetchBuild(triple);
