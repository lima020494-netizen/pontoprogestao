# Etapa 8 — limpeza final do shell

## Limpeza

- `public/vip-ponto.html` perdeu 61 linhas de oito rotinas sem qualquer referência ativa: `painelSparkline`, `painelDelta`, `painelEvolucaoSVG`, `statusGestaoDia`, `heatmapCobertura`, `setCelula`, `setHora` e `telaLote`.
- As substituições ativas continuam sendo a visão móvel/acompanhamento diário, a grade unificada com `alternarTurnoEscala` e `editarHorarioMatriz`, e a Folha MTE com seus documentos compartilhados.
- Todos os delegados globais necessários permanecem. `inicioSemana` não foi substituído porque a versão global respeita `config.inicioSemana`, ao contrário da auxiliar interna de segunda-feira da visão móvel.
- Nenhum módulo de jornada, banco, ocorrências, dados/offline, Quiosque ou documentos fiscais foi alterado.

## Offline

- O pacote estático avançou para `ponto-static-20261203-shell-etapa8-v1`.
- APIs, autenticação, dados da empresa e batidas pendentes continuam fora do cache estático; os namespaces legados não mudam.

## Validação

- `src/lib/operational-modules-stage8.test.ts` cobre a ausência das oito rotinas, as substituições ativas, os delegados, o inventário de handlers, a integridade fiscal e o cache.
- 342 testes em 51 arquivos, sem falhas; compilação automática com `build OK`.
- Duas assinaturas SHA-256 confirmam que `registrarPonto` e todo o bloco de comprovante permanecem byte a byte iguais à linha de base anterior à limpeza.
- Prévia mobile em 390 px com empresa e colaboradora inteiramente fictícias: painel e Equipe Hoje exibidos, célula da escala alterada de M para T e totalizador presente na captura.
- Folha MTE gerada e baixada em PDF real de uma página; o texto confirma empresa, colaboradora, CPF mascarado, período, escala e horários.
- Quiosque público registrou Entrada offline com NSR `000000001`; IndexedDB manteve o NSR pendente, nenhuma impressão ocorreu automaticamente, a recarga offline restaurou a batida e o histórico, e Imprimir funcionou somente por ação explícita.
- Nenhum erro de página. As 17 requisições Supabase do cenário do Quiosque foram interceptadas e abortadas; nenhum dado real foi lido ou alterado. Conta autenticada real, impressora física e sincronização externa real não foram testadas. Nada foi publicado.
