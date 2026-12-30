import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Script } from "node:vm";

const html = readFileSync("dist/index.html", "utf8");
assert.equal(html, readFileSync("index.html", "utf8"));
assert.ok(!html.includes('src="demo.js"'));
assert.ok(html.includes('fetch("/api"'));
const scripts = [...html.matchAll(/<script>([\s\S]+?)<\/script>/g)];
assert.ok(scripts.length);
for (const [, source] of scripts) new Script(source);
console.log("Admin production bundle and inline scripts passed");
