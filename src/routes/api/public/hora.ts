import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/hora")({
  server: {
    handlers: {
      GET: async () => Response.json(
        { utc_datetime: new Date().toISOString(), fonte: "SERVIDOR_APP" },
        { headers: { "cache-control": "no-store, no-cache, must-revalidate", expires: "0" } },
      ),
    },
  },
});
