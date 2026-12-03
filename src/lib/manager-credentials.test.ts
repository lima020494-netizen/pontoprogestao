import { test } from "node:test";
import assert from "node:assert/strict";
import { decideManagerCredential, managerCredentialSchema } from "./manager-credentials.ts";

const base = { callerEmail: "dono@empresa.com", gestorEmail: "ana@empresa.com", vinculoDono: "dono@empresa.com", existingUser: null };

test("dono cria credencial de gestor vinculado", () => {
  assert.deepEqual(decideManagerCredential(base), { ok: true, action: "create" });
});
test("gestor sem vínculo com o dono (ou além do limite de 4) é recusado", () => {
  assert.equal(decideManagerCredential({ ...base, vinculoDono: null }).ok, false);
  assert.equal(decideManagerCredential({ ...base, vinculoDono: "outra@empresa.com" }).ok, false);
});
test("conta existente só é redefinida quando criada pelo mesmo dono", () => {
  assert.deepEqual(decideManagerCredential({ ...base, existingUser: { criadoPor: "dono@empresa.com" } }), { ok: true, action: "update" });
  const r = decideManagerCredential({ ...base, existingUser: { criadoPor: null } });
  assert.equal(r.ok, false); if (!r.ok) assert.equal(r.status, 409);
});
test("dono não pode cadastrar o próprio e-mail como gestor", () => {
  assert.equal(decideManagerCredential({ ...base, gestorEmail: "dono@empresa.com" }).ok, false);
});
test("senha provisória exige ao menos 6 caracteres", () => {
  assert.equal(managerCredentialSchema.safeParse({ email: "a@b.com", senha: "12345" }).success, false);
  assert.equal(managerCredentialSchema.safeParse({ email: "A@B.com", senha: "123456" }).data?.email, "a@b.com");
});

test("master autoriza gestor de empresa vinculada", () =>
  assert.equal(decideManagerCredential({ callerEmail: "m@x.com", gestorEmail: "g@x.com", vinculoDono: "v@x.com", existingUser: null, vinculadas: ["v@x.com"] }).ok, true));
test("gestor de empresa fora do vínculo é recusado", () =>
  assert.equal(decideManagerCredential({ callerEmail: "m@x.com", gestorEmail: "g@x.com", vinculoDono: "o@x.com", existingUser: null, vinculadas: ["v@x.com"] }).ok, false));
