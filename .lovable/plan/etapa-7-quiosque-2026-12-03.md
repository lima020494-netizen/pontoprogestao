# Etapa 7 — Quiosque

## Escopo
- Criar `public/operacional/features/quiosque/quiosque-v20261203.js`, registrado como `quiosque.terminal` em `PontoProOperacional`.
- Extrair a coordenação e apresentação do Quiosque (PIN, identificação, histórico diário e ações de tela), mantendo delegados globais no shell com os mesmos nomes e argumentos.
- Manter no motor atual, sem reimplementar nem alterar: `registrarPonto`, NSR sequencial, gravação fiscal, carimbos civis, IndexedDB/localStorage, fila e contingência, sincronização Supabase, comprovante e impressão.
- Carregar o módulo antes da composição do shell e incluído no cache estático versionado de `ponto-offline-sw.js`, sem cachear APIs, autenticação ou dados da empresa.

## Validação
- Adicionar testes da Etapa 7 para PIN/identificação/histórico, compatibilidade dos delegados e ausência de duplicação fiscal ou de escrita/sincronização no módulo.
- Executar toda a suíte existente e conferir a compilação.
- Exercitar na prévia com dados fictícios o PIN, uma batida em contingência, o comprovante e a recarga offline; não usar nem alterar dados reais.
- Registrar o resultado e os limites da validação em `roadmap.md` e `docs/etapa-7-quiosque.md`. Nada será publicado.

## Detalhes técnicos
- O módulo receberá dependências por injeção e chamará as mesmas funções fiscais/de dados já existentes; não haverá nova regra de jornada, banco de horas, virada de meia-noite ou NSR.
- O HTML e os namespaces de armazenamento permanecerão estáveis para preservar sessões, links e batidas pendentes.
