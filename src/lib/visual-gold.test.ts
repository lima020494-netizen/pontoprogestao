import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync("public/vip-ponto.html", "utf8");
const gold = html.slice(html.indexOf('<style id="contorno-dourado">'), html.indexOf("</style>", html.indexOf('<style id="contorno-dourado">')));
test("gold is outline only and never reaches the kiosk", () => {
  assert.ok(gold.length > 0);
  assert.doesNotMatch(gold, /#tela-(home|ponto)\b|kiosk/);
  assert.doesNotMatch(gold, /background:[^;}]*#FEBE45/i);
});
test("no Harbor Fog colors remain in app sources", () => {
  for (const f of ["public/vip-ponto.html", "src/styles.css", "public/manifest.webmanifest"])
    assert.doesNotMatch(readFileSync(f, "utf8"), /#(F9FCFF|D8E6F0|A8C1D1|4A7C9C|103048)\b/i, f);
});
