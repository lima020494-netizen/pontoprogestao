import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

test("cadastro salva o responsável pelo caminho existente e atualiza as pendências do perfil", () => {
  const html = readFileSync("public/vip-ponto.html", "utf8");
  const start = html.indexOf("function salvarEmpregador(){");
  const end = html.indexOf("const gerVisiveis=", start);
  assert.ok(start > 0 && end > start);
  const values: Record<string, string> = {
    "e-tipo": "CPF", "e-doc": "12345678901", "e-razao": "Empresa teste",
    "e-fantasia": "Empresa teste", "e-mail": "teste@example.invalid",
    "e-log": "Rua teste", "e-num": "1", "e-bairro": "Centro",
    "e-cidade": "Salinópolis", "e-uf": "PA", "e-cep": "68721000",
    "e-responsavel": "  Henrique Lima  ",
  };
  const fields: Record<string, { value: string; innerHTML: string }> = {};
  const writes: { key: string; value: Record<string, unknown> }[] = [];
  const logs: string[] = [];
  let updates = 0;
  runInNewContext(html.slice(start, end) + "\nsalvarEmpregador();", {
    $: (id: string) => id === "tela-gestor" ? { classList: { contains: () => false } } :
      (fields[id] ??= { value: values[id] ?? "", innerHTML: "" }),
    LOGO_TMP: null,
    get: () => ({ logo: "logo-existente", coberturaMinima: { segunda: 2 } }),
    set: (key: string, value: Record<string, unknown>) => writes.push({ key, value }),
    log: (message: string) => logs.push(message), logoEmpresa: () => "logo-existente",
    atualizarAvatarGestor: () => updates++,
  });
  assert.equal(writes.length, 1);
  assert.equal(writes[0]?.key, "empregador");
  assert.equal(writes[0]?.value["responsavel"], "Henrique Lima");
  assert.equal(writes[0]?.value["logo"], "logo-existente");
  assert.equal(logs.length, 1);
  assert.equal(updates, 1);
});