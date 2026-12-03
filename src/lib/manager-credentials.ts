import { z } from "zod";

/** Payload enviado pelo dono da empresa ao registrar a senha provisória de um gestor. */
export const managerCredentialSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  senha: z.string().min(6).max(72),
});

export type ManagerCredentialDecision =
  | { ok: true; action: "create" | "update" }
  | { ok: false; status: number; error: string };

/**
 * Decide se o dono pode criar/redefinir a credencial do gestor.
 * Regras: o vínculo (gestor_vinculos, máx. 4, sincronizado pelo banco) precisa apontar para o dono;
 * contas já existentes só têm a senha redefinida quando foram criadas por este mesmo dono,
 * evitando que alguém sequestre uma conta alheia cadastrando o e-mail dela.
 */
export function decideManagerCredential(input: {
  callerEmail: string;
  gestorEmail: string;
  vinculoDono: string | null;
  existingUser: { criadoPor?: string | null } | null;
  /** Empresas vinculadas à master que chama (vínculo de empresas). */
  vinculadas?: string[];
}): ManagerCredentialDecision {
  const caller = input.callerEmail.trim().toLowerCase();
  const gestor = input.gestorEmail.trim().toLowerCase();
  if (!caller || caller === gestor) return { ok: false, status: 400, error: "O e-mail do gestor deve ser diferente do e-mail da empresa." };
  const donos = [caller, ...(input.vinculadas || []).map((v) => v.toLowerCase())];
  if (!input.vinculoDono || !donos.includes(input.vinculoDono.toLowerCase())) {
    return { ok: false, status: 403, error: "Este e-mail não está entre os gerenciadores autorizados desta empresa (limite de 4)." };
  }
  if (!input.existingUser) return { ok: true, action: "create" };
  if (donos.includes((input.existingUser.criadoPor || "").toLowerCase()) || (input.existingUser.criadoPor || "").toLowerCase() === caller) return { ok: true, action: "update" };
  return { ok: false, status: 409, error: "Este e-mail já possui conta própria. O gestor entra com a senha que já usa." };
}
