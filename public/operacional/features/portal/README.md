# Portal do Colaborador

`portal-colaborador-v20261203.js` concentra o acesso por PIN, a apresentação da folha, o PDF e a criação/compartilhamento do link mensal. O módulo é registrado como `portal.colaborador` e composto por `reports.nucleo`; o shell mantém delegados para `pedirPinPortal`, `portalEmpregado`, `portalGerar`, `baixarFolhaPortal` e `solicitarFolhaPorEmailPortal`.

A apuração e o documento oficial continuam compartilhados com Folha, link e ZIP. Tokens opacos, validação no servidor, fila offline, NSR e sincronização não são reimplementados aqui.
