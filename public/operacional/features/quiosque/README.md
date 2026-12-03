# Quiosque — Etapa 7

`quiosque-v20261203.js` registra `quiosque.terminal` e concentra PIN, mascaramento, identificação, histórico da jornada atual e confirmação visual. O shell mantém os oito delegados legados.

`registrarPonto`, NSR, regras de jornada/virada de meia-noite, gravação fiscal, IndexedDB/localStorage, fila, contingência, sincronização Supabase, comprovante e impressão não foram movidos nem reimplementados. O módulo recebe as dependências do shell e não acessa armazenamento ou rede diretamente.
