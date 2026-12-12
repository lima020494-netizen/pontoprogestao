# Logos enviadas em 11/12/2026 — somente prévia
- [x] Primeira imagem aplicada à identidade app/Gestor; segunda ao Quiosque; logos próprias preservadas.
- [x] Favicon/PWA e arquivos usados pelo workflow Android atualizados; cache estático versionado.
- [x] Prévia: logo do acesso carregou, ícones Android e favicon servidos, identidade padrão do Quiosque confirmada, sem erros; 421 testes e build OK. APKs e aparelhos não executados; nada publicado.

# Etapa L — logos finais e menu lateral (somente prévia)
- [x] Primeira logo nova no bloqueio do Gestor e como padrão do /admin; endereço legado `/vip-logo.png` também substituído, sem remover a precedência da logo própria da empresa.
- [x] Cache offline sem `/vip-logo.png`, avançado para `ponto-static-20261212-etapa-l-v1`; vitrine, login, abertura, troca de empresa, bloqueio e login do /admin conferidos na prévia.
- [x] Moldura dourada somente no módulo selecionado da gaveta; seleção Painel → Banco conferida em 390×844, demais itens sem moldura e sem alterações de navegação.
- [x] 421 testes aprovados; verificação visual isolada sem erros. Configurações do /admin com sessão master real não verificadas porque o backend externo não permite sessão pelas ferramentas. Nada publicado.

# Etapa 0 — preparação dos riscos (somente prévia, sem mudar regras)
- [x] Reproduzir P1/P2/P3 nos módulos reais com dependências simuladas; três falhas esperadas executadas e confirmadas em modo estrito.
- [x] Atualizar README técnico atual, documentação de riscos e decisões; regras e dados existentes preservados.
- [x] Exigir suíte completa antes de preparar/gerar as duas variantes dos APKs; workflow não disparado nesta etapa.
- [x] Regressão local: 421 testes aprovados, incluindo três falhas esperadas; modo estrito confirmou as três falhas reais e três controles verdes; verificação de build OK.
- [ ] Confirmar backups diários reais: aguarda captura/datas em More → Database → Manage → Backups; ferramentas não expõem o inventário.

# Cores — volta da paleta original com contorno dourado (somente prévia)
- [x] Paleta anterior restaurada em Gestor, Portal, /admin, PDFs, manifest e Capacitor; ícones SVG mantidos.
- [x] Contorno dourado fino em hero, avatar/notificações, KPI Em jornada, botões principais e item ativo do menu; /admin no botão principal.
- [x] Quiosque, favicon, PWA e APK do Quiosque como antes; APK/logo do Gestor com detalhes dourados (opção 4).
- [x] Varredura: nenhuma cor Harbor Fog no código; testes e build verdes.
- [ ] Conferência em aparelho real e /admin com conta real (exige login do dono); novo APK precisa ser gerado e reinstalado.

# Roadmap

## Etapa 2 — DSR móvel, fechamento e carregamento automático (prévia, sem publicar)
- [x] 1. DSR móvel semanal (segunda–domingo) para quem não tem escala própria na semana: primeira ausência útil elegível, somente uma por semana, domingo sem fator nesse caso, desfazer com auditoria e efeito imediato sem falta/débito. Dez testes novos; regressão completa com 399 testes e build verdes. Prévia com dados fictícios confirmou DSR roxo, desfazer, retorno da falta, domingo 480→960 e nenhum erro; conta real não testada.
- [x] 2. “Ponto fechado até” por empresa no armazenamento existente; Pacote do Contador sugere o fim do mês e permite gerar sem fechar; aviso lista DSRs presumidos sem impedir; fechamento consolida com auditoria, bloqueia ajustes diários/manuais/escalas e oferece reabertura somente ao gestor com motivo/auditoria. Reaberto, o DSR volta a ser revisável sem gerar falta/débito. Oito testes novos; 407 testes e build verdes. Não houve tempo para a conferência visual do pacote nem teste com conta real antes de esgotar os créditos.
- [x] 3. Seleção automática em Banco, Folha, Relatórios, Escalas, Portal e contexto manual; demais módulos revisados. 410 testes e build verdes. Prévia com dados fictícios confirmou troca de colaborador/data sem botão extra; sessão real não testada. Exportações e salvamentos permanecem explícitos.
- [x] 4. Substituição visual salva na prioridade Harbor Fog acima; revisão exaustiva permanece pendente, sem descartar o trabalho estável.
- Restrições: não alterar NSR, PIN, fila IndexedDB/offline, sincronização, meia-noite, hora oficial, comprovante, vínculo/licença, autenticação/RLS ou outras regras de banco; testes e build verdes; nunca publicar.

## Etapa 1 — Quiosque estável e domingo (prévia, sem publicar)
- [x] Teclado compacto desde o início e cartão reservado; cinco telas de 320×480 a 720×1280 mantêm teclado/Registrar imóveis ao digitar e limpar o PIN, sem rolagem. 376 testes verdes; verificação com dados fictícios isolados (sessão real indisponível).
- [x] Fator de domingo condicionado à ausência de DSR explícito em outro dia da mesma semana do colaborador (início configurado, segunda por padrão). Feriados preservados; Tratamento usa a mesma decisão do banco. 13 novos cenários cobrem retroativo, virada de mês, outros colaboradores, semanas adjacentes, fator 1 e carga prevista.
- [x] 389 testes aprovados e build OK. Extrato em tela e após recarga offline: domingo com DSR +08:00, domingo sem DSR +16:00, retroativo +08:00 e acumulado +24:00; feriado continua +16:00. Dados fictícios isolados; conta real e terminal físico indisponíveis. Nada publicado; regras protegidas preservadas.

## Vínculo de empresas — prévia, sem publicar
- [x] Tabela de vínculos e acesso da master às empresas vinculadas (gestores presos à própria empresa).
- [x] Licença única seguindo a master; limite por plano (1/2/3 empresas contando a master), substituindo o limite por aparelho.
- [x] Seletor de empresa no Painel do Gestor (só master) e cadastro de empresa vinculada em Empresa & Parâmetros.
- [x] /admin: listar, vincular contas existentes sem perder dados e desvincular (empresa segue sozinha, licença própria com tolerância de 7 dias).
- [x] Quiosque sempre na empresa do login, sem seletor; NSR e fila separados.
- [ ] Teste com contas reais (master + vinculada) depende de sessão autorizada; nada publicado.

## Hora oficial do Quiosque — prévia, sem publicar
- [x] Usar o servidor do app como fonte principal de UTC; WorldTimeAPI/TimeAPI somente como reservas.
- [x] Ancorar a hora em relógio monotônico para que mudanças no relógio do aparelho não alterem as batidas; gravar fonte e instante oficial em cada registro novo, preservando NSR, cálculos e histórico.
- [x] 367 testes aprovados e build OK. Prévia confirmou endpoint sem cache, “Hora do servidor”, nenhuma chamada às reservas quando o servidor responde e batida fictícia NSR 000000001 com `fonteHora=SERVIDOR_APP`; salto simulado de seis horas no Android não mudou o instante. Login/sincronização reais e aparelho físico não testados; nada publicado.

## Quiosque Leve — prévia, sem publicar
- [x] Carregar no modo Quiosque apenas PIN, batida, comprovante, dados/fila e a leitura mínima de jornada; Gestor, relatórios, editor de escalas, portal e exportadores ficam fora do boot e do precache.
- [x] Desligar animações/efeitos e observadores gráficos do Quiosque, mantendo relógio, reconexão, envio imediato e retentativa da fila em 120 segundos.
- [x] 361 testes aprovados; prévia sem erros confirmou zero solicitações dos módulos retirados e pacote completo no Gestor. Batida fictícia gerou NSR 000000001 e comprovante, permaneceu na fila e no histórico após recarga offline. Sem dados reais, impressão física ou sincronização externa real; não publicado.

## Impressão Sunmi D2 mini no APK — publicação autorizada
- [x] Ponte nativa compatível com a página pública já carregada pelo APK (`printerInit`, `printText`, `lineWrap`) e com `printLines` da versão atual; reconexão do serviço incluída.
- [x] Geração Android temporária e idempotência validadas; 355 testes e build verdes. Página pública confirmada com `printLines` e acesso à ponte do WebView; publicação autorizada por Henrique.
- [ ] Impressão física depende de teste na Sunmi D2 mini; a página publicada atualiza o APK instalado ao reabrir, e o reforço nativo entra no próximo APK gerado.

## Notificações exclusivamente do dia atual — prévia
- [x] Filtrar avisos e contagem da fila pelo dia atual da empresa, sem alterar a associação fiscal de jornadas noturnas; avisos não seguem filtros de relatórios.
- [x] 354 testes aprovados; celular com dados fictícios confirmou aviso exclusivo de 03/12 e remoção ao virar para 04/12, mantendo oito batidas intactas e sem erros. Cache atualizado; sessão real continua indisponível, sem publicar.

## Central de notificações — prévia, sem publicar
- [x] Substituir lembretes de cadastro por avisos nominais de atraso, intervalo e hora extra, com acesso ao colaborador/data no Tratamento; empresa segue na gaveta, ações de conta mantidas.
- [x] 351 testes aprovados; prévia em 400/1280px confirmou os quatro tipos de aviso, busca/data do colaborador no Tratamento e atualização de extra em curso para concluída, sem erros. Cálculos compartilhados e motor fiscal preservados; cache atualizado e build OK. Verificação com dados fictícios isolados; conta real permanece sem sessão autorizada disponível.

## Completar perfil — prévia, sem publicar
- [x] Incluir responsável no formulário existente de Empresa & Parâmetros, salvar pelo mesmo fluxo e atualizar as pendências do avatar; preservar motor fiscal e sincronização.
- [x] Atualizar cache offline; 344 testes aprovados e build OK. Clique, salvamento, releitura e desaparecimento do aviso conferidos em 400/1280px com dados fictícios isolados; conta real não verificada porque não há sessão autorizada disponível.

## Organização mobile — revisão geral (prévia, sem publicar)
- [x] Corrigir tabelas analíticas e fichas com identificação dos valores e grade compacta.
- [x] Reduzir espaços de filtros, indicadores, cadastros, escalas e tratamento; preservar documentos e motor fiscal.
- [x] Conferir telas em 360/400/768/1280px com dados fictícios: início, quatro relatórios, fichas, colaboradores, tratamento, escalas, banco, folha, aplicativos e empresa; entradas públicas sem rolagem lateral/erros. 342 testes e build OK; cache novo e recarga offline verificados.
- [x] Revisar abertura: módulos após HTML inicial, preloads paralelos e fontes sem bloquear primeira tela; indicador com marca/repetição em conexão lenta; fundo e ícone de abertura preparados para as duas variantes Android. Recursos XML validados contra o template real; URLs/IDs, motor fiscal, NSR e filas intactos; sem publicação web.
- [ ] Validação real de login/sincronização e abertura dos novos APKs em aparelho: bloqueada por ausência de sessão autorizada neste Supabase externo e de aparelho físico; exige gerar/instalar novos APKs. A navegação interna foi conferida apenas com dados fictícios.


## Entrada direta no login nos APKs ✅ (prévia, sem publicar)
- [x] Corrigir a variante Gestor para abrir `https://vippontopro.app/gestor`, sem passar pela vitrine da raiz; Quiosque permanece em `/quiosque` e o alias legado continua sendo uma cópia do Quiosque.
- [x] Corrigir também o atalho/link PWA do Gestor para `/gestor`, sem conta ou credenciais; raiz e `/conheca` continuam sendo a vitrine. Cache offline avançado para `ponto-static-20261203-entrada-login-apks-v1`.
- [x] 342 testes em 51 arquivos e build OK; prévia em 400×710 confirmou login visível nos dois destinos e Conheça somente na raiz, sem erros. Geração/instalação dos APKs e aparelho físico não executados aqui; versões já instaladas exigem nova compilação e reinstalação.

## Ícones dos APKs — Quiosque azul e Gestor dourado multitonado ✅ (prévia, sem publicar)
- [x] `public/icon-quiosque.png` com o Azul Oficial (gradiente marinho → ciano) e `public/icon-gestor.png` com o dourado multitonado (bronze profundo → âmbar → ouro radiante), ambos 512×512 com o desenho centralizado na zona segura de ~66% do ícone adaptativo Android.
- [x] Cache offline avançado para `ponto-static-20261203-icones-apk-v1` no service worker e nas seis suítes que fixam a versão, para os aparelhos buscarem os arquivos novos sem alterar os nomes usados pela automação e pela central.
- [x] 342 testes em 51 arquivos e build OK; a prévia serve os dois PNGs com 200 e 512×512. A automação continua aplicando cada arquivo aos cinco mipmaps de cada APK; compilação Android, release e aparelhos não executados aqui, sem dados reais alterados.

## Modularização — Etapa 8: limpeza final do shell ✅ (prévia, sem publicar)
- [x] Remover oito rotinas legadas órfãs (61 linhas), preservar todos os delegados ativos e manter `inicioSemana` configurável; motor fiscal, jornada/banco, Quiosque e dados/offline não foram editados.
- [x] Cache `ponto-static-20261203-shell-etapa8-v1`; 342 testes em 51 arquivos e build OK, com hashes SHA-256 inalterados para batida e comprovante.
- [x] Prévia fictícia mobile confirmou Gestor, M→T, Folha MTE/PDF real de uma página, NSR 000000001, fila/histórico após recarga offline e impressão explícita; 17 chamadas Supabase abortadas, sem dados reais ou erros de página. Conta real, impressora física e sincronização externa real não testadas. Registro em `docs/etapa-8-limpeza-shell.md`.

## Modularização — Etapa 7: Quiosque ✅ (prévia, sem publicar)
- [x] Extrair PIN, mascaramento, identificação, histórico da jornada e confirmação visual para `quiosque.terminal`, com oito delegados globais e os mesmos handlers; gravação, NSR, jornada, fila, sincronização e comprovante permanecem no motor anterior.
- [x] Cache `ponto-static-20261203-quiosque-etapa7-v1` inclui o módulo sem APIs/auth/dados; testes SHA-256 confirmam `registrarPonto` e comprovante byte a byte iguais à linha de base.
- [x] 337 testes em 50 arquivos e build OK. Prévia fictícia em 390 px confirmou PIN, NSR 000000001, batida/fila offline, impressão apenas explícita e histórico após recarga offline, sem erros; todas as chamadas à nuvem foram bloqueadas e nenhum dado real foi usado. Impressora física e sincronização autenticada real não testadas. Registro em `docs/etapa-7-quiosque.md`.

## Modularização — Etapa 6: Portal do Colaborador ✅ (prévia, sem publicar)
- [x] Extrair PIN, apresentação da folha, PDF e criação/compartilhamento do link mensal para `portal.colaborador`, composto por `reports.nucleo` com os cinco handlers legados delegando ao módulo.
- [x] Preservar folha/PDF compartilhados, token opaco mensal, cálculos, Portaria 671, NSR, IndexedDB, fila e sincronização; cache `ponto-static-20261203-portal-etapa6-v1` inclui o novo módulo sem dados/APIs.
- [x] 328 testes em 49 arquivos e build OK; prévia fictícia gerou folha e PDF de uma página, validou o POST com PIN/competência e recarregou offline com o módulo em cache. Sessão/link foram simulados; conta real não testada. Registro em `docs/etapa-6-portal.md`.

## Ajustes de 29/11 (prévia, sem publicar)
- [x] Isolar diálogos da página do Gestor; rolagem livre e retorno ao topo antes/depois de trocar abas, inclusive subabas.
- [x] Super Admin com e-mail/senha e papel admin validado no servidor pelo acesso do próprio usuário, sem PIN secundário; manter controles de licenças, empresas e configurações.
- [x] 302 testes aprovados; build OK; navegador em 390×844, 390×500, 768×1024 e 1280×900 confirmou rolagem até o fim, subida e reset sem overflow lateral, com cenário de apresentação isolado. Login público permanece com senha e listar sem sessão retorna 401. Apuração, NSR, auditoria, fila e sincronização não alterados; sem publicar.
- [ ] Validar login real e leitura/controle de licenças autenticados: sessão não disponível para Supabase externo; conexão de consulta do Supabase expirada. Nenhum dado real foi alterado.

## Revisão cruzada da regra de intervalos (prévia, sem publicar)
- [x] Relatórios, ranking/conformidade, PDF geral e ficha 1-on-1 usam o span real entrada–saída e os mesmos tipos/supressões corrigidos.
- [x] Folha individual/lote/portal/link/ZIP, XML e AFD/AEJ compartilham os documentos fiscais existentes; sincronização Supabase e rotas de servidor não possuem outra apuração de intervalo. Cadastro e registro de batidas não bloqueiam o pré-assinalado.
- [ ] Decisão do usuário pendente: Painel do Dia/período executivo ainda omite alertas com pré-assinalado e após conclusão; Tratamento sinaliza duas batidas pela jornada prevista (>6h), sem usar o span real nem detectar pausa curta com quatro batidas. Como estavam fora do escopo anterior, nenhum comportamento foi alterado antes da confirmação.

## Ajustes de 24/11 — navegação, Suporte e intervalos ✅ (prévia, sem publicar)
- [x] Navegação inferior removida por completo, padding extra revertido e 234 listeners restaurados.
- [x] Suporte do Gestor e do bloqueio transformado em aba vertical fixa na borda direita, a 120 px da base, em Azul Profundo/Dourado, texto branco, hover Azul Praia e chamada original preservada.
- [x] Intervalos apurados pelo span entrada–saída acima de 360 min, inclusive com pré-assinalado; ausência, batida incompleta e pausa curta geram seus tipos e supressão correspondentes. Conformidade usa o mesmo span e a ficha 1-on-1 mostra a situação em tela/PDF.
- [x] Cache offline atualizado para ponto-static-20261124-ajustes-intervalos-suporte-v1, sem alterar batidas, NSR, banco ou sincronização.
- Validação: 292 testes em 42 arquivos e build OK. Playwright com dados fictícios confirmou 08:30–16:50 = 08:20 de span, 60 min suprimidos, 0% de conformidade, ficha em tela e PDF real de uma página, Suporte no Gestor/bloqueio e modal de contato; 390 px sem overflow ou erros e sem requisições de escrita. Sessão externa autenticada não disponível; nada publicado.

## Etapa 10 — Painel executivo e identidades Android ✅ (prévia, sem publicar)
- [x] Painel reformulado conforme os prints: total de jornadas, Hoje/7/30 dias e Personalizado, cinco cartões com variação real sobre o período anterior equivalente, percentuais e sparklines, donut de presença, rankings por colaborador e setor/unidade, três curvas de evolução e detalhamento com filtros, busca e paginação 15/20.
- [x] Ícones próprios de 512 px para Quiosque (terminal azul) e Gestor (painel com dourado), exibidos na central e aplicados pela automação aos cinco mipmaps de cada APK. Configuração do Gestor alinhada a com.pontoprogestao.gestor, HTTPS na raiz; RawBT e alias legado permanecem exclusivos do Quiosque.
- [x] Modelo visual derivado das mesmas jornadas diárias, sem nova apuração fiscal, gravação, NSR ou polling. Histórico anterior carregado sob demanda para as comparações; cache offline atualizado para ponto-static-20261123-etapa10-painel-v1.
- Validação: 290 testes em 42 arquivos e build OK. Prévia fictícia confirmou 252/60/12 jornadas em 30/7/1 dias, filtros, busca por PIN, seletor personalizado, rankings, gráficos, dois ícones e 390 px sem overflow ou erros. YAML interpretado corretamente. Compilação Android, release, aparelhos, sessão externa autenticada e dados reais não verificados; sem publicação.

## Etapa 9 — Ranking de intervalos e aplicativos ✅ (prévia, sem publicar)
- [x] Ranking de Intervalos Não Usufruídos por tempo suprimido, ocorrências e nome, com conformidade das jornadas acima de 6h, situação/reincidência e ficha 1-on-1; ocorrências e modelo do PDF geral preservados.
- [x] Central Aplicativos & Acessos com Quiosque, QR dinâmico, sincronização/fila, Painel do Gestor web/PWA, instruções de instalação e downloads Android separados, sem credenciais nos links.
- [x] Configuração Capacitor com.pontoprogestao.gestor na raiz e automação dual para PontoPro-Quiosque.apk e PontoPro-Gestor.apk; RawBT limitado ao Quiosque e alias oficial Ponto-pro-gestao.apk preservado.
- [x] 285 testes em 41 arquivos e build OK. Prévia fictícia confirmou a ordem Bruno/Ana/Carla/Daniel, conformidade 0%/50%/100%, ficha real de uma página com datas, tempos, anotações e assinaturas, dois cards, QR, links e PWA; desktop/390px sem overflow ou erros e nenhuma chamada à nuvem no cenário. Cache offline atualizado para ponto-static-20261122-etapa9-aplicativos-v1.
- Validação: YAML da automação conferido; compilação Android, release, instalação física, sessão externa e hardware não executados neste ambiente. Dados reais, batidas, NSR e regras de cálculo não alterados; sem publicação.

## Etapa 8 — Consolidada (prévia, sem publicar)
- [x] Hub exclusivamente com quatro relatórios executivos e PDF geral de cada relatório.
- [x] Ficha 1-on-1 de intervalos com tempo suprimido, anotações e assinaturas.
- [x] Atraso líquido após desconto da tolerância nos relatórios e fichas.
- [x] Busca universal por nome/matrícula/CPF em Folha, Banco, Manual e Relatórios.
- [x] Virada noturna automática com tag +1 dia e timestamp civil associado à jornada inicial.
- [x] Testes, PDFs, prévia e integridade offline verificados, sem publicar.

- Validação: 281 testes / 40 arquivos, build OK; seis PDFs baixados e renderizados (cabeçalhos genéricos e página extra corrigidos), busca CPF/matrícula, ambas as entradas noturnas com leitura de volta e recarga offline conferidas com dados fictícios. Dados reais e NSRs históricos não alterados; sincronização autenticada externa indisponível neste Supabase, sem publicação.

- [x] Evolução — Etapa 5: nova identidade Azul Profundo #03446C, Azul Praia #1E86C0, Dourado #FEBE45 e Tinta Noite #0B2130, Plus Jakarta Sans/Inter, cards de 16px e logo/ícones atualizados. Seletor reutilizável com campo de data/hora, seis atalhos, calendário de intervalo, navegação mensal/anual, De/Até e Aplicar; painel filtra indicadores, anel, setores, ranking, tendência e equipe por período, com histórico sob demanda. Reuso dos cálculos diários e índice único por leitura evitam duplicidade sem alterar regras ou batidas. 272 testes e build OK; Playwright com 53 colaboradores e três meses fictícios validou períodos, filtros, busca/PIN, paginação 15/20 e desktop/mobile sem overflow, erros ou chamadas à nuvem no cenário. Sem dados reais, sessão externa autenticada ou publicação.

- [x] Evolução — Etapa 3: Folga Compensada na matriz/semana e importação com motivo mínimo de 5 caracteres e gestor identificado; débito nominal derivado uma vez, auditoria e histórico informativo sem pendência artificial. Descansos legados continuam neutros; vigência, marcações originais e ocorrências existentes preservadas. Outbox de escala/auditoria em IndexedDB por conta com fallback local e envio antes da leitura na reconexão. 260 testes passaram; prévia com dados fictícios confirmou 08:00 de débito (5x2), validação, autoria, Inbox Zero, histórico e IndexedDB; sem dados reais ou publicação. Sincronização autenticada externa não verificada.
- [x] Evolução — Etapa 4: gestor autenticado entra direto no Painel (PIN só no Quiosque/portal; autor = conta logada), ciclo M→T→N→D→F com motivo/autor em F, matriz/PDF agrupados por setor e planilha ordenada por setor; 263 testes OK; prévia, sem publicar.

- [x] Painel do Gestor — Etapa 2: Torre de Controle unificada seguindo os anexos, anel de presença/conclusão, setores/unidades e ranking, tendência Hoje/Mês e tabela com busca, filtros e seletor de 15/20 linhas. Relatório de Frequência/PDF preservado sob demanda. 250 testes aprovados, build OK; preview com 53 colaboradores fictícios confirmou paginação, busca/PIN, filtro, período, atalho e desktop/390px sem overflow/erros. Dados reais, regras, NSR, auditoria e fila preservados; sem publicação. Sincronização externa autenticada não verificada.

- [x] Evolução Etapa 2: Painel do Dia integrado ao Início com cinco KPIs-filtro, situação da equipe, timeline, tempos de jornada/intervalo, alertas de 4h/6h, tolerância configurada, virada noturna e atalho ao Tratamento. Atualização local a cada 30s, sem polling ao Supabase; véspera carregada sob demanda somente antes das 6h. Preview fictício conferiu 8 colaboradores, filtros, atalho com data/PIN, desktop/390px sem overflow/erros e zero consultas à nuvem em 31s; 246 testes/build OK, sem dados reais ou publicação. Sessão externa autenticada não verificada.
- [x] Evolução Etapa 1: triagem leve sem folha mensal, quatro KPIs-filtro, lotes de 20 e Matriz Visual unificada com ciclo M/T/N/F/D e horários rápidos. Preview fictício confirmou falta filtrada, 20→31 registros, M→T, horário 18:30–03:00 e nenhuma tabela detalhada duplicada; corrigida reutilização de escala sobreposta com chave antiga, sem registro-sombra. Suíte final 246 testes/build OK, sem publicar.

- [x] Fase 1 da matriz de escalas: chips M/T/N/F/D, semana/mês, carga semanal pela apuração e PDF da equipe com logo; clique e persistência conferidos com dados fictícios no desktop/celular. Horários cadastrados e bloqueio preservados, sem publicar.

- [x] Etapa 0 da modularização: linha de base registrada em docs/etapa-0-linha-de-base.md; 194 testes em 29 arquivos passaram, incluindo 12 novos cenários de cálculo, fila, consumo e AFD/AEJ. Navegador com dados fictícios confirmou upgrade IDB 1→2, duas batidas preservadas offline e envio único na reconexão; cargas mediram 7/5/7 consultas (inicial/cache/forced). Motor e service worker mantiveram os mesmos hashes; nenhum dado real ou regra alterado e nada publicado.
- [x] Etapa 1 da modularização: namespace local, contexto por referência, aliases delegantes e extração de formatos/data/CPF em public/operacional; demais módulos só com fronteiras documentadas. 201 testes em 30 arquivos e build OK; preview fictício confirmou login, PIN, Quiosque, Portal, Gestor, fila 1→2, envio único, consultas 7/5/7 e recarga offline sem erros. Registrada em docs/etapa-1-shell-contexto-compatibilidade.md; nenhuma regra/dado real alterado e nada publicado.
- [x] Etapa 2 da modularização: jornada, escala, ocorrências, trabalho apurado, banco, folha/resumo e pendências extraídos em cinco módulos com compositor único e aliases globais. 208 testes em 31 arquivos, tipos/build OK; cenário misto manteve 44:00, 32:00, 10:00 e +09:20. Preview fictício confirmou fluxos, fila, consultas 7/5/7 e recarga offline com nove módulos, sem erros. Registrada em docs/etapa-2-dominio-compartilhado.md; nenhum dado real alterado e nada publicado.
- [x] Etapa 3 da modularização: Supabase, armazenamento, IndexedDB, fila e sincronização extraídos em cinco módulos com cliente/auth e aliases globais preservados. 217 testes em 32 arquivos, tipos/build OK; preview fictício confirmou upgrade 1→2, duas batidas mantidas na falha e enviadas na reconexão, consultas 7/5/7 e recarga offline com fila preservada. Registrada em docs/etapa-3-dados-cache-offline.md; nenhum dado real alterado e nada publicado.
- [x] Etapa 4: documentos/folha/fiscal/exportações/núcleo extraídos com aliases; 228 testes/34 arquivos e build OK. Folha/extrato conferidos visualmente; XML/AFD/AEJ/ZIP/BIFF8 gerados e validados com dados fictícios. Recarga offline preservou batida e módulos; reconexão simulada esvaziou fila. Consumo 7/5/7 mantido nos testes. docs/etapa-4-documentos.md registra limites; sem dados reais ou publicação.
- [ ] Etapas 5–7 da modularização: aguardando autorização explícita após a conclusão e apresentação da Etapa 4.

- [x] Reduzir egress: removido polling de identidade/suporte e recarga periódica do quiosque; preservada retentativa e envio imediato da fila. Auditoria paginada em 50 por fonte, backup completo sob demanda. Empregador/feriados e identidade usam cache IndexedDB por conta com validade de 5 min, invalidação ao salvar e atualização explícita no Terminal/reconexão. 180 testes passaram; cache real e upgrade preservando fila conferidos no navegador, sem erros; build OK. Somente preview; sincronização autenticada externa e economia real de egress não verificadas. Auditoria 6.2 continua bloqueada por conexão expirada conforme abaixo.

- [x] Revisar Banco de Horas: consulta somente leitura confirmou 84 registros da Penina, vigência em 03/10 e todas as batidas de 01/02 excluídas com ocorrências de compensação. Corrigidos extrato sem histórico, paginação, resumo/PDF/CSV calculados antes da carga e saldo diário fora da vigência; extrato mostra todos os dias e vigência. Tipos legados repetidos normalizados apenas na leitura. 174 testes passaram, scripts/build OK e cópia real conferida em desktop/390px sem erros. Sem alteração de registros ou publicação; sessão autenticada da cliente não disponível no Supabase externo, por isso login/sincronização de ponta a ponta não verificados.

- [x] Tratamento de Ponto: inbox, KPIs, timeline por jornada, seleção em massa e gaveta com autorizador/motivo obrigatórios, períodos e anexo PDF/JPG/PNG até 1 MB no registro account-scoped existente. APK permanente em /download, /apk e configuração. 140 testes passaram; prévia desktop/celular, abono em lote até Tudo em dia, anexo e madrugada 00:20 conferidos com dados isolados, sem erros; redirects 302 corretos. Cálculos preservados, sem publicar. Gravação autenticada/sincronização externa não verificáveis; KPI de solicitações conta somente ocorrências realmente pendentes, sem inventar solicitações ou criar novo portal.

- [x] /download e /apk redirecionam à release oficial; Terminal Quiosque oferece APK/instruções; madrugada manual permite tipo e fechamento da noite anterior, com data civil preservada e log único. 127 testes passaram, build OK e formulário/redirects conferidos com dados isolados; sem publicar. Login/sincronização autenticada externos e instalação física do APK não verificáveis; auditoria anterior segue bloqueada abaixo.

- [x] Pacote operacional 31/10: cabeçalho/gaveta simplificados, suporte flutuante contextual, fechamento CSV/XLS sem faltas em dias abertos/futuros, madrugada com fuso Belém e correção de jornada civil legada, vitrine na raiz com recuperação preservada, favicon ICO e base Capacitor com.pontoprogestao.app em /quiosque. 116 testes passaram; prévia e ZIP real conferidos com dados isolados; build OK. Sem publicar. Android é configuração inicial, sem APK/assinatura ou validação física; conta autenticada externa não verificável. Auditoria 6.2 continua bloqueada como abaixo.

- [x] Pacote 6.2 visual: identidade oficial fixa/admin claro sem seletores, card de acesso do Gestor, link/QR copiável do Quiosque e aviso de suporte. 107 testes passam e build OK; PIN/link/QR/aviso conferidos com dados isolados, sem validação autenticada real ou hardware; não publicado. Cálculos e rotina de impressão preservados.
- [ ] Ativar auditoria 6.2 e leitura do aviso pelo dono da empresa: migração supabase-suporte-62.sql bloqueada por conexão Supabase expirada. Tabelas existem, mas consulta confirmou ausência dos triggers; reconexão necessária, sem alegar auditoria ativa. Histórico normal continua na nuvem; API agora verifica erros no início/encerramento do suporte.

- [x] Etapa 6.1: logo enviada/ícones versionados, text_color com contraste por superfície, /gestor com PIN/bloqueio/logoff e limites dinâmicos de gerenciadores, /quiosque e raiz sem engrenagem, suporte/chamados no gestor. 93 testes aprovados, páginas públicas e PIN com dados isolados conferidos em 390/768/1280, build OK. Sem publicar; login real, gravação autenticada global e hardware/PWA instalado não verificáveis no Supabase externo. Chamados usam WhatsApp/e-mail configurados, sem sistema separado de tickets.

- [x] Etapa 4: quatro abas admin; marketing_site_content/app_settings criadas com grants/RLS, planos existentes compartilhados, identidade/Sobre protegidos e refletidos no app/atestado. Gravação autenticada real não verificável no Supabase externo.
- [x] Impressão: aviso de 2s, sem card persistente; conexão ESC/POS BLE, envio em blocos conferido em simulação. InnerPrinter virtual não garantida; impressora física indisponível para validação.
- [x] Manifesto any/maskable separado; id/scope/start_url preservados para instalações existentes. Online sincroniza fila imediatamente e atualiza nuvem; manual corrigido. 33 testes de identidade/cálculos passaram, prévia pública sem erros, API sem sessão 401; não publicado. WebAPK e painel autenticado real não verificáveis aqui.

- [x] V3 operacional: ZIP somente na folha com PDFs/AFD/XLS analítico e CSV; quatro grupos de justificativas, períodos editáveis INSS/maternidade, autorização manual e fator da empresa. Prévia com dados isolados: gravação/edição/recarga, ZIP/XLS e PDF com 31 dias em uma A4 conferidos, sem sobreposição ou erros; férias neutralizadas (não debitadas), descontos em minutos não equivalem a folha salarial/eSocial. Acesso autenticado externo e impressora física não verificáveis; sem publicação ou alteração de dados reais.

- [x] Revisar redundâncias estéticas: retirar estilos sobrescritos e indicador sem uso, harmonizar abas/tabela/cards com tokens da marca, corrigir largura dos cards e remover alça/animação indevidas no Gestor; modais centralizados no desktop e inferiores no celular. 42 testes aprovados e prévia sem erros; dados isolados, folha A4/quiosque/cálculos preservados e sem publicação. Não constitui auditoria legal ou teste em conta real.

- [x] Corrigir importação de escala em grade e formato antigo para aceitar opções do menu e variações de folga compensada; CSV confirmado com dados isolados, 27 testes aprovados e build OK. Sem publicar ou alterar dados reais; sincronização autenticada externa não verificada.

- [x] Separar débito de folga compensatória das faltas e neutralizar débitos de atestado/falta justificada ou abonada na apuração compartilhada; 28 testes aprovados, extrato e folha conferidos com dados isolados e build OK. Supabase/AFD e dados reais preservados; acesso autenticado externo não verificável. Somente preview.

- [x] Vincular jornada do anexo ao cadastro da empresa com sábado separado (08–12), dias úteis 08–12/14–18 e domingo DSR; gravação/edição em dados isolados, folha em desktop/celular, PDF de uma A4 e oito testes conferidos. Apuração e dados reais preservados; sincronização autenticada externa não verificada. Somente preview.

- [x] Mini tabela DOM–SÁB de horário de trabalho conforme anexo, usando cadastro da empresa na tela e no PDF compartilhado; sete testes aprovados, 31 dias em uma A4 e tabela sem transbordamento em 390px, com dados isolados. Somente preview.

- [x] Remover cards duplicados dos colaboradores, mantendo somente a tabela formatada; tabela única e Editar conferidos com dados isolados.

- [x] Aplicar Cartão de Ponto Calculado com logo, identificação e jornada semanal, grade funcional zebrada, totais e quadros Banco/Observações na tela e PDF compartilhado, sem alterar apuração; referência IMG_20261016_221807.jpg ausente, seguido texto enviado.
- [x] Conferir 31 dias e assinaturas em uma A4, justificativas extensas em anexo sem corte e ZIP com PDF/AFD/CSV; 390/768/1280 sem transbordamento, 19 testes aprovados e build OK. Corrigidos jornada semanal cortada e espaço excessivo que provocava anexo desnecessário. Somente preview, sem publicar ou alterar dados reais; conta autenticada externa e impressora física não verificáveis.

- [x] Reformular espelho A4 com cabeçalho dividido, grade diária, asteriscos e resumo em três linhas, preservando apuração e justificativas; 50%/100% não classificados sem regra configurada, extras totais preservadas.
- [x] Simplificar vigência opcional, Batidas sem sub-abas, Escalas, ajuda do Banco e pacote mensal direto; retorno limpo de 2s do Quiosque preservado e conferido.
- [x] Downloads PDF/ZIP conferidos com dados isolados: 31 dias, resumo e assinaturas em uma A4; justificativa duplicada corrigida, notas extensas preservadas em anexo sem corte. Telas 390/768/1280 sem transbordamento, 22 testes aprovados e build OK. Sem publicação ou alteração de dados reais; acesso autenticado externo e dispositivos físicos não verificados.

- [x] Restaurar Dashboard de Frequência abaixo do resumo executivo na entrada e no retorno pela gaveta; filtros, dois gráficos e download PDF conferidos com dados isolados, sem transbordamento em 390px. 18 testes passaram e build OK; somente preview, sem alteração de dados reais ou validação autenticada externa.

- [x] Fixar cabeçalho do Gestor e harmonizar fundo, gaveta e três indicadores com a logo; home sem blocos redundantes, Quiosque intacto.
- [x] Consolidar resumo do período na folha branca e PDF oficial compartilhado pelo ZIP, preservando cálculos e separando saldo mensal do acumulado.
- [x] Conferir rolagem e gaveta em 390/768/1280, PDF A4 de duas páginas com resumo/assinaturas sem sobreposição; 24 testes passaram e build OK. Dados isolados, sem publicação; conta autenticada real não verificada.

- [x] Clarear o Dashboard com saudação, três indicadores e ações compactas, preservando a gaveta.
- [x] Conferir Lei 605/49 art. 9 e Súmula 146 TST; feriados precedem jornadas, descansos não geram falta/débito inferido, crédito integral 1:1 sem presumir adicional monetário ou dobrar banco. Escala específica de sábado/domingo preservada; marcações intactas.
- [x] Fechar gaveta imediatamente e carregar Folha, Banco e Logs com casca visual e cache de sessão preservado.
- [x] 21 testes passaram; navegação em 390/768/1280 sem erros ou transbordamento. Feriado com 09:00 extras/crédito e zero débito conferido na folha e no PDF oficial. Somente preview, sem publicação ou alteração de dados reais; conta autenticada externa não verificável neste ambiente.

- [x] Modernizar navegação do Gestor com gaveta acessível, atalhos diretos e retorno ao Dashboard.
- [x] Adicionar painel executivo com relógio ao vivo e indicadores derivados das jornadas existentes, sem alterar cálculos.
- [x] Conferir navegação em 390px, 768px e 1280px com dados isolados; relógio, indicadores, módulos, ocorrência, retorno e quiosque passaram sem erros. Testes de regras preservadas passaram; conta real e aparelhos físicos não conferidos. Nenhuma publicação.

- [x] Comprimir logo de 752.474 para 22.127 bytes preservando transparência e disponibilizar bibliotecas locais com cache offline; Supabase @2 fixado em 2.117.3, versão efetivamente servida pelo CDN na conferência.
- [x] Trocar Dashboard, Banco e Atestado por PDF; remover funções órfãs e caminho A4 pelo navegador, preservando comprovante térmico.
- [x] Harmonizar botões, tabelas, espaçamentos e ocorrências; celular de 360px e tablet retrato/paisagem conferidos sem transbordamento lateral.
- [x] Validar os três downloads PDF tabelados, recarga offline com bibliotecas disponíveis e seis testes; somente prévia, sem alterar dados reais. Conta autenticada real e dispositivos físicos não verificáveis neste ambiente.

- [x] Remover impressão redundante da folha individual, lote e PINs; downloads de PDFs e ZIP com PDF/AFD/CSV conferidos com dados isolados.
- [x] Neutralizar marcas públicas e alegações regulatórias no sistema e /conheca, inclusive conteúdo comercial legado, preservando identificadores de impressora.
- [x] Corrigir resposta de carregamento comercial e formulário master; testes de permissão passaram e API sem sessão retorna 401. Gravação autenticada com conta real não verificável no Supabase externo deste ambiente.
- [x] Adicionar primeiros passos dispensáveis por conta; três acessos e persistência do ocultar conferidos.
- [x] Ajustar toque mínimo 44px, tabelas, filtros e viewport dinâmico; cinco telas conferidas em computador, tablet e celular. Corrigidos botão cortado no celular e sobreposição lateral no tablet. Teclado virtual físico e impressora não testados; viewport reduzido com campo focado conferido.

- [x] Corrigir a folha PDF no gerador compartilhado por downloads, portal e ZIP; downloads individual, lote, portal e link conferidos com dados isolados (ZIP e conta real não verificados).
- [x] Revisar os demais PDFs com tabelas alinhadas, quebras seguras e conferência visual de folha, PINs, manual, dashboard, atestado e cupom, sem publicar.
- [x] Fazer Imprimir da Folha MTE abrir exclusivamente o espelho A4 completo, isolado do cupom térmico de 58 mm; teste de isolamento passou e A4 conferido visualmente (impressora física não verificada).

- [x] Unificar Sobre global e logo com gravação protegida e leitura compartilhada; testes de permissões e leitura passaram (gravação com conta master real não disponível no ambiente).
- [x] Criar /conheca e convite discreto no login, preservando sistema raiz.
- [x] Configurar metadados, sitemap e robots; validar somente em preview, sem publicação.

- [x] Neutralizar identificação do cupom 58 mm, preservando campos e impressão.
- [x] Organizar ações da folha e criar Pacote do Contador ZIP (PDFs, AFD e CSV).
- [x] Aplicar Escala > Padrão e remover atrasos das ocorrências da folha/PDF.
- [x] Corrigir grafia Ponto Pro Gestão e validar com dados isolados em preview sem publicação (conta real e impressora física não verificadas).

- [x] Aplicar nome Ponto Pro Gestão e logo anexada às telas, documentos e ícones, preservando dados e validando somente em preview.

- [x] Criar links mensais temporários e exclusivos para a folha do colaborador.
- [x] Disponibilizar visualização isolada e download do PDF oficial no celular.
- [x] Permitir compartilhar o link por e-mail enquanto o envio automático aguarda domínio próprio.
- [x] Compactar o teclado do kiosk para telas de baixa altura sem alterar as batidas.
- [x] Adicionar rótulos acessíveis e foco visível ao visualizador de senha e aos controles do kiosk.
- [x] Simplificar e completar o Dashboard de Frequência sem repetir indicadores.
- [x] Validar navegação por teclado, leitura dos rótulos e apresentação do dashboard.
- [x] Compactar as batidas do dia no kiosk em quatro marcações e ações rápidas, sem rolagem.
- [x] Atualizar o comprovante térmico com endereço, SHA-256, QR compacto e avanço seguro para corte.
- [x] Licenças: trial 7 dias, tolerância 7 dias, bloqueio seguro, planos 1-3 empresas, 20 colaboradores.
- [x] Termos de Uso com aceite registrado, tela de Assinatura PIX e painel do desenvolvedor.
- [x] Login: autenticar no Supabase antes de qualquer verificação de plano, sem bloqueio indevido.
- [x] Criar conta: remover a trava de limite de empresas do aparelho, inclusive para o e-mail do desenvolvedor.
- [x] Enviar por e-mail o mesmo texto exibido no comprovante impresso da última marcação.
- [x] Aplicar o visual Enterprise Dark em Planos, Gestor e Quiosque, com cards PIX e métricas destacadas.
- [x] Reorganizar o Gestor em uma central clara com módulos por cards e Dashboard integrado.
- [x] Dividir o quiosque amplo entre informações à esquerda e registro à direita, preservando o celular compacto.
- [x] Padronizar todas as impressões e PDFs com cabeçalho da empresa e rodapé institucional completo.
- [x] Adicionar confirmação para marcações repetidas em menos de 2 minutos.
- [x] Compactar o comprovante térmico de 58 mm sem QR Code e sem tipo de marcação.
- [x] Exibir no quiosque somente os horários cronológicos do dia.
- [x] Zerar margens e condensar a impressão térmica web, SUNMI e RawBT.
- [x] Unificar batidas manuais e ocorrências em uma Gestão de Batidas diária consolidada.
- [x] Corrigir ícones e manifesto PWA com margem segura para a splash do Android.
- [x] Resumo geral do Banco de Horas com filtros, impressão e CSV.
- [x] Mover batidas do REP; editar/excluir batidas manuais e ocorrências com auditoria.
- [x] Folha/PDF com ocorrências enxutas e quadro de Tratamentos e Justificativas.
- [x] Estética VIP: exportações sob demanda (PDF/Excel/ZIP), janela inicial de batidas do mês corrente com histórico sob demanda, vibração e botão "Registrando..." no quiosque, modais em gaveta inferior no celular, cards de colaboradores no celular.
- [x] Planos e limites dinâmicos (app_config 'planos'): painel /admin edita nome, preços, limites e status; app do cliente lê os limites do plano ativo com fallback 10/25/50.
- [x] Ícones PWA regenerados a partir da logo oficial (192/512/apple-touch/favicon, versionados e simples).
- [x] Modo Suporte virou pílula compacta fixa no rodapé, liberando topo, gaveta e quiosque.
- [x] Falta injustificada sem débito no banco (só desconto salarial); banco debita apenas Folga Compensatória e carga incompleta.
- [x] Atrasos removidos da folha e do banco; permanecem só no Dashboard gerencial.
- [x] Lançamento unificado das 4 batidas (Entrada, Saída/Retorno Intervalo, Saída) no Tratamento e na batida manual
- [x] Painel do Gestor — Etapa 1: rotina de 3 atalhos e bloco Terminal de Ponto removidos do início; menu renomeado para "📊 Painel do Gestor"; Terminal Quiosque logo abaixo no grupo Rotina & Operação. 246 testes OK; regras, cálculos e dados intactos; nada publicado.

## Etapa 6 — Painel do Gestor unificado ✅ (prévia, não publicado)
- [x] Tela inicial única "Painel do Gestor": saudação, empresa, seletor de período, 4 KPIs (Presença, Em Atividade, Alertas de Intervalo, Pendências → Tratamento), "Precisa de Decisão", presença por setor e equipe paginada 15/20 com busca e avatares.
- [x] Gerenciadores Autorizados por e-mail (até 4, sem PIN); PIN restrito ao Quiosque/portal.
- [x] Perfil na gaveta com nome, iniciais, cargo e e-mail (fallback no responsável da empresa).
- [x] Gaveta em 4 blocos; "Terminal Quiosque" → "Aplicativos & Acessos"; novo atalho Relatórios.

## Etapa 7 — Relatórios Analíticos ✅ (prévia, não publicado)
- [x] Unificar Pontualidade & Atrasos (taxa, minutos, recorrência e rankings), Intervalos Não Usufruídos (>6h sem pausa ou <1h), Horas Extras 50%/DSR/Feriados 100% e Consolidado Pré-Folha mensal com período, setor e colaborador.
- [x] Disponibilizar ficha individual 1-on-1 em tela/PDF com previsto/realizado, tolerância, atrasos, anotações e assinaturas; centralizar Matriz de Escalas e Frequência Detalhada, sem mover Extrato do Banco nem Relatório de PINs.
- [x] Apuração derivada da Folha e do fechamento contábil compartilhados; histórico sob demanda, sem polling, gravações ou alteração de batidas/NSR. Módulo incluído no cache offline versionado.
- [x] 283 testes em 40 arquivos e build OK. Prévia com quatro colaboradores fictícios percorreu as seis abas, filtro por setor, ficha real em PDF e 390px sem erros ou transbordamento; PDF de uma página conferido por leitura. Sem autenticação externa, dados reais ou publicação.

- [x] Bloco 1 mobile: correção de intervalo incompleto no relatório; navegação inferior revertida nos ajustes de 24/11.

## Ajustes de 25/11
- [x] Visão geral (hero, KPIs 2x2, semana, Equipe Hoje, escala em cápsulas), menu de avatar e barra inferior móvel com Suporte

## Pacote 28/11
- [x] Acesso Gestor sem PIN: até 4 gestores por e-mail com credenciais próprias; PIN só no Quiosque/colaborador

## Segurança — avisos selecionados de 02/12
- [x] Proteger recuperação administrativa e remover concessão pública de papel; 320 testes aprovados, build verde e pedido anônimo rejeitado com 401 na prévia.
- [x] Revisar renovação manual sem bloquear o controle autorizado de licenças; aviso inaplicável dispensado, acesso exclusivo master + admin preservado.
- [ ] Ativar proteção de senhas vazadas — depende do dono no painel do Supabase externo.
