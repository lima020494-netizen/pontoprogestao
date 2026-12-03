import { z } from "zod";
import { developerInfoSchema } from "./developer-info";
import { conhecaSchema } from "./conheca-content";
import { planosSchema } from "./plans";
import { appSettingsSchema } from "./app-settings";

// Caller identity and role are validated by the license endpoint, never by a PIN.
export const adminSchema = z.discriminatedUnion("acao", [
  z.object({ acao: z.literal("dev_info"), info: developerInfoSchema }),
  z.object({ acao: z.literal("conheca"), conteudo: conhecaSchema }),
  z.object({ acao: z.literal("listar") }),
  z.object({ acao: z.literal("renovar"), email: z.string().email(), dias: z.union([z.literal(30), z.literal(365)]) }),
  z.object({ acao: z.literal("cortesia"), email: z.string().email() }),
  z.object({ acao: z.literal("bloquear"), email: z.string().email() }),
  z.object({ acao: z.literal("plano"), email: z.string().email(), plano: z.number().int().min(1).max(3) }),
  z.object({ acao: z.literal("suporte_iniciar"), email: z.string().email(), motivo: z.string().trim().min(3).max(300) }),
  z.object({ acao: z.literal("config"), pix: z.string().max(140), whatsapp: z.string().max(40),
    precos: z.record(z.string(), z.number().nonnegative().nullable()).optional(), precosAnuais: z.record(z.string(), z.number().nonnegative().nullable()).optional() }),
  z.object({ acao: z.literal("planos"), planos: planosSchema }),
  z.object({ acao: z.literal("vinculo_admin"), master: z.string().email(), email: z.string().email() }),
  z.object({ acao: z.literal("vinculo_desfazer"), email: z.string().email() }),
  z.object({ acao: z.literal("settings"), settings: appSettingsSchema }),
]);