# Etapa 7 — Quiosque

## Extração

- `public/operacional/features/quiosque/quiosque-v20261203.js` registra `quiosque.terminal` no namespace `PontoProOperacional`.
- O módulo concentra a coordenação do PIN, mascaramento, identificação do colaborador, histórico da jornada atual e confirmação visual da batida.
- Os oito globais legados (`renderPin`, `pinAdd`, `pinBack`, `pinLimpar`, `agendarLimpeza`, `buscarFuncionario`, `mostrarHistoricoDia` e `confirmacaoRapida`) permanecem como delegados, preservando os handlers existentes.
- `registrarPonto`, `proximoNSR`, a jornada/virada de meia-noite, o armazenamento, IndexedDB, a fila, a sincronização e todo o comprovante/impressão continuam no motor anterior. O módulo não contém gravação fiscal nem chamadas Supabase.

## Offline

- O arquivo entra no pacote estático atômico `ponto-static-20261203-quiosque-etapa7-v1`.
- APIs, autenticação, dados da empresa e batidas pendentes continuam fora do cache estático; os namespaces legados não mudam.

## Validação

- Testes automatizados cobrem os quatro dígitos, mascaramento, busca, PIN inválido, migração legada, histórico, ações do último NSR, confirmação, delegados e cache.
- Dois testes de impressão digital SHA-256 garantem que `registrarPonto` e todo o bloco de comprovante permaneçam byte a byte iguais à linha de base anterior à extração.
- 337 testes em 50 arquivos, sem falhas; compilação automática com `build OK`.
- Prévia em 390 px com empresa e colaboradora inteiramente fictícios: módulo carregado, service worker controlando a página, PIN identificado e histórico exibido.
- Batida offline gravada com NSR `000000001`, tipo Entrada e data/jornada civis preservadas; IndexedDB manteve o NSR pendente e nenhuma impressão do navegador ocorreu automaticamente.
- A ação explícita Imprimir acionou o caminho manual uma vez. Após recarga offline, o cache novo estava presente, a fila continuava com o mesmo NSR e o histórico na tela mostrou novamente a batida.
- Nenhum erro de página. Todas as requisições Supabase do cenário foram interceptadas e abortadas; nenhum dado real foi lido ou alterado. Impressora física e sincronização autenticada real não foram testadas. Nada foi publicado.
