# Motor operacional — transição incremental

`public/vip-ponto.html` continua sendo a entrada e o shell. A transição usa arquivos JavaScript clássicos, locais e versionados, sem mudar rotas, autenticação ou o modelo de armazenamento.

## Etapa 1 — base ativa

1. `boot/namespace-v20261110-etapa1.js`
2. `core/formatos-v20261110-etapa1.js`
3. `boot/contexto-v20261110-etapa1.js`
4. `boot/compatibilidade-v20261110-etapa1.js`

O namespace único é `window.PontoProOperacional`. O contexto não copia nem grava conta, sessão ou dados: seus getters leem as fontes legadas já existentes. Os aliases preservam os nomes usados pelo HTML e pelos handlers inline.

## Etapa 2 — domínio ativo

5. `domain/escala-v20261110-etapa2.js`
6. `domain/ocorrencias-v20261110-etapa2.js`
7. `domain/jornada-v20261110-etapa2.js`
8. `domain/banco-v20261110-etapa2.js`
9. `domain/nucleo-v20261110-etapa2.js`

O compositor recebe `get`, `funcPorPin` e `cargaEscala` do shell e monta um único núcleo compartilhado. As implementações não consultam DOM, nuvem, IndexedDB ou fila. Jornada, escala, ocorrências, trabalho apurado, banco, folha, resumo e pendências usam esse núcleo; os nomes globais antigos são apenas delegações.

## Etapas 3–7 — dados, documentos e funcionalidades

- `data.nucleo` mantém armazenamento, IndexedDB, fila offline e Supabase no fluxo legado.
- `reports.nucleo` compartilha folha, documentos, exportações, relatórios analíticos e Portal do Colaborador.
- Gestor, escala e intervalo usam módulos de apresentação sem duplicar apuração.
- `quiosque.terminal` coordena PIN e confirmação; gravação fiscal, NSR, fila e comprovante permanecem no motor injetado pelo shell.

## Preparação dos riscos — Etapa 0 (11/12/2026)

`src/lib/preparation-risks.test.ts` executa os módulos reais com relógio, temporizadores e cliente de persistência simulados, sem conectar à nuvem. P1 envia duas filas independentes com o mesmo NSR; P2 envelhece a âncora e falha na renovação; P3 troca a conta entre agendamento e envio do empregador. Os três resultados seguros ainda falham e são marcados com `test.failing`, nunca `skip`/`todo`.

O modo `PONTO_RISKS_STRICT=1 bun test src/lib/preparation-risks.test.ts` expõe as mesmas falhas e deve terminar com erro nesta etapa. O prazo de um ano do cenário P2 demonstra ausência de expiração, não define validade de produção. A [documentação da preparação](../../docs/etapa-0-preparacao-riscos.md) detalha os limites, decisões, fluxo dos APKs e a verificação pendente de backups. Não houve alteração nos módulos operacionais.

## Etapa 8 — limpeza final do shell

Foram removidos somente oito corpos órfãos das telas substituídas: três gráficos antigos do painel, um status diário sem chamadas, o heatmap retirado da interface, duas ações da matriz antiga e a tela de lote sem entrada na interface. Os delegados globais ativos foram preservados.

`inicioSemana` permanece no shell porque respeita `config.inicioSemana`; a auxiliar interna da visão móvel não é uma substituta equivalente. A suíte da Etapa 8 bloqueia o retorno das rotinas removidas e compara os trechos fiscais byte a byte. O service worker não armazena APIs, autenticação ou dados da empresa.

## Quiosque Leve

Com `modo=quiosque`, o boot inclui somente formatação, hora oficial, leitura de escala/jornada usada pela batida, dados/fila, Supabase e `quiosque.terminal`. `core.horaOficial` consulta `/api/public/hora` antes das reservas WorldTimeAPI/TimeAPI e ancora o UTC recebido em `performance.now()`; novas batidas gravam `fonteHora`, `horaSincronizadaEm` e `criadoEm` sem depender de mudanças posteriores do relógio Android. O compositor de domínio mantém a mesma jornada civil e só adiciona ocorrências, banco e painéis quando esses módulos estão presentes no modo Gestor. Relatórios, portal, exportadores, grade de escalas e observadores visuais não são solicitados no Quiosque; animações e transições ficam desativadas pela classe `quiosque-leve`.

O service worker `ponto-static-20261203-portal-leve-v1` pré-instala apenas o pacote essencial. Ao abrir o Gestor, a página solicita `CACHE_MANAGER_ASSETS` para completar o pacote offline. A fila de batidas, a sincronização imediata, a retentativa de 120 segundos e a reconexão permanecem ativas nos dois modos.
