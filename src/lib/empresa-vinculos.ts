import { z } from "zod";

/** Vínculo de empresas: a master conta como 1 empresa; o plano define o total (1/2/3 por padrão). */
export function limiteEmpresasPlano(planos: Record<string, { empresas?: number } | undefined>, plano: number | null | undefined) {
  const p = Math.min(3, Math.max(1, Number(plano) || 1));
  const v = Number(planos[String(plano ?? p)]?.empresas);
  return Number.isInteger(v) && v >= 1 ? v : p;
}

/** Pode adicionar mais uma vinculada? `vinculadas` não inclui a master. */
export const podeVincular = (vinculadas: number, limite: number) => vinculadas + 1 < limite;

/** Ao sair do vínculo a empresa segue sozinha: licença própria vence agora e entra na tolerância. */
export function licencaAposDesvincular(agora: Date) {
  return { status: "ativo", data_vencimento: agora.toISOString(), tipo_pagamento: "pix", observacao: "Desvinculada em " + agora.toISOString().slice(0, 10) };
}

export const vinculoCriarSchema = z.object({
  acao: z.literal("vinculo_criar"),
  nome: z.string().trim().min(2).max(160),
  cnpj: z.string().trim().min(11).max(20),
  email: z.string().trim().toLowerCase().email().max(254),
  senha: z.string().min(6).max(72),
});
