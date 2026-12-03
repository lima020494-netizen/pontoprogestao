import { test } from "node:test";
import assert from "node:assert/strict";
import { licencaAposDesvincular, limiteEmpresasPlano, podeVincular } from "./empresa-vinculos.ts";

const planos = { "1": { empresas: 1 }, "2": { empresas: 2 }, "3": { empresas: 3 } };
test("plano 1 não permite vinculadas", () => assert.equal(podeVincular(0, limiteEmpresasPlano(planos, 1)), false));
test("plano 2 permite só uma vinculada além da master", () => {
  assert.equal(podeVincular(0, limiteEmpresasPlano(planos, 2)), true);
  assert.equal(podeVincular(1, limiteEmpresasPlano(planos, 2)), false);
});
test("plano 3 permite até duas vinculadas", () => {
  assert.equal(podeVincular(1, limiteEmpresasPlano(planos, 3)), true);
  assert.equal(podeVincular(2, limiteEmpresasPlano(planos, 3)), false);
});
test("desvinculada vence agora e entra na tolerância", () => {
  const agora = new Date("2026-12-03T12:00:00Z");
  assert.equal(licencaAposDesvincular(agora).data_vencimento, agora.toISOString());
});
