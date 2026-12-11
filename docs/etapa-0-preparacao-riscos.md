# Etapa 0 — preparação dos riscos

Data: 11/12/2026. Escopo: testes, documentação e barreira de testes no workflow Android. Somente prévia; nenhuma publicação, migração, gravação em dados reais ou geração de APK foi executada.

## Evidências reproduzidas

| Risco | Caminho real executado | Resultado observado | Expectativa segura ainda falhando |
| --- | --- | --- | --- |
| P1 | `data.fila-offline.sincronizarPendentes` + `data.supabase.linhaPonto` | Duas filas de terminais independentes enviam marcações diferentes com NSR `000000001` na mesma conta. Ambos os envios retornam sucesso e retiram o NSR da fila. A persistência simulada pela chave `email_dono,nsr` fica com apenas uma linha. | Preservar as duas marcações distintas. |
| P2 | `core.horaOficial.criar` / `sincronizar` | Após sincronização oficial, um ano monotônico offline e falha das três fontes, a hora avança sem saltos e mantém o mesmo instante de sincronização, mas `confiavel` continua `true`. | Uma âncora tão antiga, sem renovação, não continuar confiável. |
| P3 | `data.supabase.nuvemPush` / `nuvemPushAgora` | Empregador A agendado com atraso de 400 ms; conta trocada para B antes do temporizador. O envio contém os dados de A com `email_dono` de B. | Não enviar dados de A à conta B. |

As marcações e os dados fictícios originais permanecem intactos nos testes. P1 usa dois pedidos sequenciais independentes: não depende de colisões no mesmo lote, que podem ter comportamento diferente no banco. O cliente simulado aplica a chave de conflito solicitada pelo módulo; não é uma prova de incidente ocorrido na conta do usuário nem teste do banco real/RLS. P3 verifica o destino escolhido pelo cliente; não afirma que uma política real permitirá a gravação.

## Testes e interpretação

```sh
bun run test
PONTO_RISKS_STRICT=1 bun test src/lib/preparation-risks.test.ts
```

- Suíte normal verificada: 421 testes, zero falhas inesperadas, em 64 arquivos; **inclui três falhas esperadas**, que continuam sendo riscos abertos.
- Modo estrito verificado: exatamente três falhas (P1: 1 linha em vez de 2; P2: confiança `true` em vez de `false`; P3: empresa B em vez de A) e três controles aprovados.
- Os controles conferem reenvio idempotente, âncora nova oficial e gravação sem troca de conta.
- As marcações de falha esperada não ignoram os testes. Se a expectativa segura passar numa etapa futura, `test.failing` deixa a suíte vermelha até ser removido. Não converter para `skip`, `todo` nem capturar a falha para aparentar correção.

## Decisões e limites

1. Executar módulos reais com dependências injetadas, sem copiar sua implementação para os testes; assim o cenário acompanha mudanças futuras.
2. Não resolver os riscos nesta preparação. Não renumerar NSRs históricos, apagar marcações, implantar alocador, alterar fila/IndexedDB, sincronização, confiança da hora ou isolamento de contas.
3. O intervalo longo de P2 é uma sonda de ausência de expiração; **nenhum TTL de produção foi escolhido**. Preservar o avanço monotônico e a regra de meia-noite.
4. O limite do aplicativo continua de quatro batidas por dia. Resultados de dias passados, cálculos, PIN, comprovante, vínculo/licença, autenticação e auditoria não são modificados.
5. O job `tests`, com Bun 1.4.5 e instalação congelada pelo lockfile, executa `bun run test`. O job matricial `build` depende de `tests`: nenhuma variante inicia preparação Android quando a suíte falha. O job `release` continua dependendo de `build`.
6. Não alterar os gatilhos existentes (`push` na `main` e execução manual) nem os destinos dos APKs. O workflow foi validado localmente por teste de dependência/ordem; não foi disparado nem compilado no GitHub nesta etapa. O comportamento de release automático já existente permanece.

## Backups diários — não confirmados

A documentação da plataforma indica **More → Database → Manage → Backups**, mas as ferramentas disponíveis nesta conversa não retornam o inventário/datas dos backups deste projeto. Não é possível confirmar que backups diários estão disponíveis a partir do código, do esquema ou de um export.

Foi solicitada uma captura dessa tela mostrando as datas. Conferir a existência de cópias recentes e a sequência diária antes de registrar disponibilidade. Não restaurar nem criar cópias por conta própria. **More → Database → Manage → Settings → Export data** é exportação de dados, não confirmação de backups automáticos. Se a tela mostrar conexão externa em vez da lista, a verificação continua pendente no serviço conectado.

## Entregas desta etapa

- Testes dos três riscos com falhas esperadas e modo estrito verificável.
- README técnico atual, documentação dos módulos e decisões atualizados.
- Suíte completa obrigatória antes da preparação das duas variantes Android.
- Backups: consulta documental concluída; disponibilidade real pendente das datas da tela.