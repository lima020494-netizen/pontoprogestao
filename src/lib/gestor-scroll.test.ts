import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const html = readFileSync(new URL("../../public/vip-ponto.html", import.meta.url), "utf8");
test("switching manager screens resets scroll immediately and after deferred rendering", () => {
  const inner = { scrollTop: 200 };
  const screen = { scrollTop: 900, querySelector: () => inner, classList: { contains: () => false } };
  const target = { innerHTML: "" };
  const frames: Array<() => void> = [];
  const start = html.indexOf("function resetarScrollGestor()");
  const end = html.indexOf("function pararRelogioGestor()", start);
  const context = { trocaGestor: 0, $: (id: string) => id === "tela-gestor" ? screen : target,
    esc: (text: string) => text, requestAnimationFrame: (fn: () => void) => frames.push(fn), render: () => { screen.scrollTop = 500; inner.scrollTop = 100; } };
  runInNewContext(html.slice(start, end) + ';carregarTelaGestor("gestor-body","Equipe",render);', context);
  assert.equal(screen.scrollTop, 0);
  assert.equal(inner.scrollTop, 0);
  while (frames.length) frames.shift()?.();
  assert.equal(screen.scrollTop, 0);
  assert.equal(inner.scrollTop, 0);
});