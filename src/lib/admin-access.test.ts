import { test } from "node:test";
import assert from "node:assert/strict";
import { authorizeAdminAccess } from "./admin-access.server";

const url = "https://auth.example.com";
const request = (token?: string) => new Request("https://app.example.com/api/public/admin-acesso", {
  method: "POST", ...(token ? { headers: { authorization: `Bearer ${token}` } } : {}),
});
function fixture(email: string, role: string | null, confirmed = true, invalid = false) {
  const calls: string[] = [];
  const mockFetch: typeof fetch = async (input, init) => {
    const target = String(input);
    calls.push(target);
    assert.equal(new Headers(init?.headers).get("authorization"), "Bearer caller-token");
    if (target.includes("/auth/v1/user")) return Response.json(invalid ? { message: "Invalid token" } : {
      id: "user-id", email, email_confirmed_at: confirmed ? "2026-12-02T00:00:00Z" : null,
    }, { status: invalid ? 401 : 200 });
    assert.ok(target.includes("/rest/v1/user_roles"));
    assert.ok(target.includes("user_id=eq.user-id"));
    return Response.json(role ? [{ role }] : []);
  };
  return { calls, config: { url, key: "publishable-test-key", fetch: mockFetch } };
}
test("anonymous requests cannot send administrative emails or change roles", async () => {
  const f = fixture("pontoprogestao@gmail.com", "admin");
  assert.equal(await authorizeAdminAccess(request(), f.config), 401);
  assert.equal(f.calls.length, 0);
});
test("invalid sessions cannot reach administrative access", async () => {
  const f = fixture("pontoprogestao@gmail.com", "admin", true, true);
  assert.equal(await authorizeAdminAccess(request("caller-token"), f.config), 401);
  assert.equal(f.calls.length, 1);
});
test("another administrator cannot manage the master account", async () => {
  const f = fixture("other@example.com", "admin");
  assert.equal(await authorizeAdminAccess(request("caller-token"), f.config), 403);
  assert.equal(f.calls.length, 1);
});
test("master account without administrator role is rejected", async () => {
  const f = fixture("pontoprogestao@gmail.com", null);
  assert.equal(await authorizeAdminAccess(request("caller-token"), f.config), 403);
});
test("unconfirmed master email is rejected", async () => {
  const f = fixture("pontoprogestao@gmail.com", "admin", false);
  assert.equal(await authorizeAdminAccess(request("caller-token"), f.config), 403);
});
test("confirmed master administrator is authorized without a PIN", async () => {
  const f = fixture("pontoprogestao@gmail.com", "admin");
  assert.equal(await authorizeAdminAccess(request("caller-token"), f.config), 200);
  assert.equal(f.calls.length, 2);
});