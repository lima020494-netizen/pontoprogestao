import { createFileRoute } from "@tanstack/react-router";
import { MASTER_EMAIL } from "@/lib/developer-info";

// Administrative recovery requires the confirmed master identity and existing role.
// Anonymous recovery uses Supabase Auth directly and never provisions privileges.
export const Route = createFileRoute("/api/public/admin-acesso")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)) {
          return Response.json({ error: "Sessão inválida." }, { status: 401, headers: { "cache-control": "no-store" } });
        }
        const url = process.env['SUPABASE_URL'];
        const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
        if (!url || !key) return Response.json({ error: "Serviço indisponível." }, { status: 503 });
        const { authorizeAdminAccess } = await import("@/lib/admin-access.server");
        const status = await authorizeAdminAccess(request, { url, key });
        if (status !== 200) return Response.json({ error: "Acesso não autorizado." }, { status, headers: { "cache-control": "no-store" } });
        const origin = new URL(request.url).origin;
        const redirectTo = `${origin}/admin/senha`;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const sent = await supabaseAdmin.auth.resetPasswordForEmail(MASTER_EMAIL, { redirectTo });
        if (sent.error) return Response.json({ error: "Não foi possível enviar o e-mail agora." }, { status: 500 });
        return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
      },
    },
  },
});
