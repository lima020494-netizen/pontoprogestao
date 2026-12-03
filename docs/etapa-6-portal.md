# Etapa 6 — Portal do Colaborador e link mensal

## Extração

- `public/operacional/features/portal/portal-colaborador-v20261203.js` registra `portal.colaborador` no namespace `PontoProOperacional`.
- O módulo concentra `pedirPinPortal`, `portalEmpregado`, `portalGerar`, `baixarFolhaPortal` e `solicitarFolhaPorEmailPortal`.
- `reports.nucleo` injeta as dependências do shell e expõe as cinco funções; os globais existentes continuam como delegados para os handlers inline.
- A folha, os KPIs e o PDF continuam vindos de `htmlFolha`, `kpisFolha`, `gerarFolhaMTE` e `gerarPDFComLogo`. Nenhuma apuração foi copiada para o portal.
- O link mensal continua usando `POST /api/public/folha-link`, sessão atual, PIN e competência; a URL retornada contém o token opaco e temporário fornecido pelo servidor.

## Offline e limites

- `ponto-offline-sw.js` usa `ponto-static-20261203-portal-etapa6-v1` e inclui o novo arquivo no pacote atômico.
- APIs, autenticação, dados da empresa e fila de batidas continuam fora do cache estático.
- Não houve mudança em jornada, virada de meia-noite, banco de horas, Portaria 671, NSR, IndexedDB, fila ou sincronização Supabase.

## Validação

- 328 testes em 49 arquivos, sem falhas; compilação automática com `build OK`.
- Prévia com dados inteiramente fictícios: módulo e cinco handlers disponíveis, portal aberto no mês atual, folha renderizada e PDF oficial baixado.
- PDF conferido por leitura: uma página, colaboradora, empresa, batidas e rodapé da Portaria MTE 671/2021.
- Criação do link exercitada com sessão e resposta do endpoint simulados: corpo contendo somente PIN e competência, sem identificador do dono; nenhum erro de página.
- Recarga offline real no navegador: service worker controlando a página, cache novo presente, módulo disponível e portal carregado sem erros.
- Não foi usada uma conta real nem criado um token real no Supabase; nenhum dado real foi alterado e nada foi publicado.
