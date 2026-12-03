import { createFileRoute } from "@tanstack/react-router";
import { decideManagerCredential, managerCredentialSchema } from "@/lib/manager-credentials";

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "cache-control": "no-store, private" } });
}

export const Route = createFileRoute("/api/public/gestor-acesso")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const bearer = request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
        if (!bearer) return json({ error: "Sessão necessária." }, 401);
        const parsed = managerCredentialSchema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return json({ error: "Informe um e-mail válido e senha com ao menos 6 caracteres." }, 400);

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(bearer);
        const caller = userData.user?.email?.toLowerCase();
        if (userError || !caller) return json({ error: "Sessão inválida." }, 401);

        const { email, senha } = parsed.data;
        const { data: vinculo } = await supabaseAdmin.from("gestor_vinculos")
          .select("email_dono").eq("email_gestor", email).maybeSingle();
        let existing: { id: string; raw_user_meta_data?: Record<string, unknown> } | null = null;
        if (!existing) {
          for (let page = 1; page <= 20 && !existing; page++) {
            const { data } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 200 });
            const u = data?.users.find((x) => x.email?.toLowerCase() === email);
            if (u) existing = { id: u.id, raw_user_meta_data: u.user_metadata };
            if (!data || data.users.length < 200) break;
          }
        }
        const { data: vs } = await supabaseAdmin.from("empresa_vinculos" as never).select("email_vinculada").eq("email_master", caller);
        const vinculadas = ((vs || []) as { email_vinculada: string }[]).map((v) => v.email_vinculada);
        const decision = decideManagerCredential({ vinculadas,
          callerEmail: caller, gestorEmail: email, vinculoDono: vinculo?.email_dono ?? null,
          existingUser: existing ? { criadoPor: String(existing.raw_user_meta_data?.["gestor_criado_por"] ?? "") } : null,
        });
        if (!decision.ok) return json({ error: decision.error }, decision.status);

        const result = decision.action === "create"
          ? await supabaseAdmin.auth.admin.createUser({ email, password: senha, email_confirm: true, user_metadata: { gestor_criado_por: caller, senha_provisoria: true } })
          : await supabaseAdmin.auth.admin.updateUserById(existing!.id, { password: senha, user_metadata: { ...(existing!.raw_user_meta_data || {}), senha_provisoria: true } });
        if (result.error) return json({ error: "Não foi possível registrar a credencial do gestor." }, 500);
        return json({ ok: true, action: decision.action });
      },
    },
  },
});
