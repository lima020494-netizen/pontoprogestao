import { test } from "node:test";
import assert from "node:assert/strict";
import { createDomainContext } from "./operational-domain-harness";

function fixture(hours: string[], options: Record<string, unknown> = {}) {
  const data = "2026-12-03";
  const f = { pin: "1100", nome: "Ana Souza", status: "Ativo", escala: "5x2", admissao: "2026-01-01", intervalo_duracao_min: 120, ...options };
  const tipos = hours.length === 2 ? ["Entrada", "Saída"] : ["Entrada", "Saída Intervalo", "Entrada Intervalo", "Saída"];
  const bs = hours.map((hora, i) => ({ pin: f.pin, data, hora, tipo: tipos[i], nsr: String(i + 1) }));
  const store: Record<string, unknown> = {
    funcionarios: [f], batidas: bs, empregador: { hEntrada: "08:00", hSaiInt: "12:00", hEntInt: "14:00", hSaida: "18:00" },
  };
  const ctx = createDomainContext({ get: (key: string, fallback: unknown) => store[key] ?? fallback, funcPorPin: () => f });
  const api = ctx.PontoProOperacional.obter("gestor.visaoMovel").criar({
    ...ctx.NUCLEO_OPERACIONAL,
    ocorrenciasIntervalo: ctx.RELATORIOS_NUCLEO.ocorrenciasIntervalo,
  });
  const line = { f, data, bs: ctx.batidasDia(f.pin, data), previsto: 480, inicio: "08:00", status: "concluido", extraMin: 0 };
  return { api, ctx, f, bs, line, notices: (overrides = {}) => api.notificacoes({ linhas: [{ ...line, ...overrides }] }) };
}

test("atraso de 16:37 para início 16:00 informa 27 minutos após tolerância de 10", () => {
  const h = fixture(["16:37", "23:00"]);
  const store = { hEntrada: "16:00" };
  const api = h.ctx.PontoProOperacional.obter("gestor.visaoMovel").criar({
    ...h.ctx.NUCLEO_OPERACIONAL,
    atrasoDia: () => h.ctx.PontoProOperacional.obter("domain.banco").criar({
      ...h.ctx.NUCLEO_OPERACIONAL, get: () => store,
    }).atrasoDia(h.f.pin, h.line.data, h.bs, 480),
  });
  const late = api.notificacoes({ linhas: [h.line] }).find((n: unknown[]) => n[6] === "atraso");
  assert.equal(late?.[7], 27);
  assert.equal(late?.[4], "1100");
  assert.equal(late?.[5], "2026-12-03");
});

test("120 minutos previstos e realizados não geram alerta de intervalo", () => {
  const h = fixture(["08:00", "12:00", "14:00", "18:00"]);
  assert.equal(h.notices().filter((n: unknown[]) => n[6] === "intervalo").length, 0);
});

test("90 minutos de intervalo para previsto 120 geram 30 minutos suprimidos", () => {
  const h = fixture(["08:00", "12:00", "13:30", "18:00"]);
  assert.equal(h.notices().find((n: unknown[]) => n[6] === "intervalo")?.[7], 30);
});

test("jornada encerrada de duas batidas gera alerta de intervalo sem alterar pré-assinalado", () => {
  const h = fixture(["08:00", "18:00"], { intervalo: { preAssinalado: true, inicio: "12:00", fim: "14:00" } });
  const before = JSON.stringify(h.bs);
  assert.equal(h.notices().find((n: unknown[]) => n[6] === "intervalo")?.[7], 120);
  assert.equal(JSON.stringify(h.bs), before);
});

test("hora extra concluída usa trabalho real compartilhado de 540 contra 480 minutos", () => {
  const h = fixture(["08:00", "12:00", "14:00", "19:00"]);
  assert.equal(h.notices().find((n: unknown[]) => n[6] === "extra_concluida")?.[7], 60);
});

test("hora extra em andamento aparece apenas enquanto está trabalhando, não durante a pausa", () => {
  const h = fixture(["08:00", "12:00", "14:00"]);
  assert.equal(h.notices({ status: "extra", extraMin: 30 }).find((n: unknown[]) => n[6] === "extra_em_curso")?.[7], 30);
  assert.equal(h.notices({ status: "intervalo", bs: h.line.bs.slice(0, 2), extraMin: 30 }).filter((n: unknown[]) => n[6] === "extra_em_curso").length, 0);
});

test("sem entrada após tolerância mantém o aviso como entrada pendente e folga não gera atraso", () => {
  const h = fixture([]);
  assert.equal(h.notices({ status: "ausente" }).find((n: unknown[]) => n[6] === "entrada_pendente")?.[4], "1100");
  assert.equal(h.notices({ status: "descanso", previsto: 0 }).filter((n: unknown[]) => n[6] === "entrada_pendente").length, 0);
});