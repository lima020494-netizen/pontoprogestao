import { createClient } from "@supabase/supabase-js";
import { canSaveDeveloperInfo, MASTER_EMAIL } from "./developer-info";

/** Verify identity and role with the caller's credentials, never service access. */
export async function authorizeAdminAccess(
  request: Request,
  config: { url: string; key: string; fetch?: typeof fetch },
): Promise<200 | 401 | 403> {
  const bearer = request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!bearer) return 401;
  const caller = createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: { Authorization: `Bearer ${bearer}` },
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        headers.set("apikey", config.key);
        return (config.fetch ?? fetch)(input, { ...init, headers });
      },
    },
  });
  const { data, error } = await caller.auth.getUser(bearer);
  const user = data.user;
  if (error || !user) return 401;
  if (user.email?.toLowerCase() !== MASTER_EMAIL || !user.email_confirmed_at) return 403;
  const { data: role, error: roleError } = await caller.from("user_roles")
    .select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
  return canSaveDeveloperInfo(user.email, !roleError && role?.role === "admin") ? 200 : 403;
}