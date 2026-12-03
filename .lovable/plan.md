# Etapa 8 — limpeza final do shell operacional

## Escopo
- Remover de `public/vip-ponto.html` somente oito rotinas órfãs das telas já substituídas: `painelSparkline`, `painelDelta`, `painelEvolucaoSVG`, `statusGestaoDia`, `heatmapCobertura`, `setCelula`, `setHora` e `telaLote`.
- Manter `inicioSemana`: a versão global respeita a configuração de início da semana da empresa e não é equivalente à auxiliar interna do módulo móvel.
- Conservar todos os delegados globais e handlers inline, inclusive reimpressão/e-mail do Quiosque, tratamento de ponto, folha, exportações, Portal e ações da grade atual.

## Proteções
- Não editar os módulos de jornada, banco, ocorrências, dados/offline, Quiosque ou documentos fiscais.
- Adicionar testes da Etapa 8 para ausência das rotinas removidas, presença das substituições ativas, paridade dos delegados e integridade byte a byte da gravação fiscal e do comprovante.
- Ajustar somente os limites de extração dos testes que usavam `setCelula` como marcador.

## Finalização
- Atualizar a versão do cache em `public/ponto-offline-sw.js` e as asserções correspondentes.
- Atualizar a documentação da modularização e o roadmap.
- Executar toda a suíte, conferir o build e exercer na prévia os fluxos fictícios de Gestor, escala, exportações e Quiosque, com Supabase bloqueado no teste.
- Não publicar em produção.
