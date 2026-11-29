import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { canSaveDeveloperInfo, developerInfoSchema } from "./developer-info";

describe("Global developer information permissions", () => {
  test("authenticated master with admin role can save without any PIN", () => {
    assert.equal(canSaveDeveloperInfo("pontoprogestao@gmail.com", true), true);
  });
  test("another account cannot administer even with admin role", () => {
    assert.equal(canSaveDeveloperInfo("cliente@example.com", true), false);
  });
  test("master without admin role cannot administer", () => {
    assert.equal(canSaveDeveloperInfo("pontoprogestao@gmail.com", false), false);
  });
  test("logo accepts raster data only, not executable SVG", () => {
    const profile = { nome: "Henrique", empresa: "Atalaia", tipoDoc: "CPF", doc: "", email: "", telefone: "", cidade: "", versao: "1", registroINPI: "" };
    assert.equal(developerInfoSchema.safeParse({ ...profile, logo: "data:image/png;base64,YWJj" }).success, true);
    assert.equal(developerInfoSchema.safeParse({ ...profile, logo: "data:image/svg+xml;base64,YWJj" }).success, false);
  });
});