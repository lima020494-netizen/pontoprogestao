import { test } from "node:test";
import assert from "node:assert/strict";
import { adminSchema } from "./admin-requests";

test("license listing and controls accept requests without a secondary PIN", () => {
  for (const request of [
    { acao: "listar" },
    { acao: "renovar", email: "empresa@example.com", dias: 30 },
    { acao: "renovar", email: "empresa@example.com", dias: 365 },
    { acao: "cortesia", email: "empresa@example.com" },
    { acao: "bloquear", email: "empresa@example.com" },
    { acao: "plano", email: "empresa@example.com", plano: 2 },
  ]) assert.equal(adminSchema.safeParse(request).success, true);
});