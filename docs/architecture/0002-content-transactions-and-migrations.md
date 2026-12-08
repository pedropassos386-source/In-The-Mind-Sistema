# ADR 0002 — conteúdo declarativo, transações e migração

Status: aceito para Alfa • 08/12/2026.

## Decisão

Manter JavaScript ES modular com domínio puro e migração incremental, em vez de reescrever a base em TypeScript antes do primeiro teste real. Conteúdo criado pelo usuário é JSON declarativo, validado por presets allowlist; fórmulas usam parser próprio sem avaliação de código. Execução opera em snapshot clonado e só entrega estado final quando todos os passos terminam. Falha retorna o snapshot original e log de rollback.

Snapshots publicados são Items `contentDefinition` com `definitionId` e `definitionVersion`. Rascunho de Studio fica em setting de mundo restrito ao GM. Schema de Actor sobe de 1 para 2 por migração idempotente; ela cria estrutura vazia, nunca concede pontos.

## Consequências

- Segurança e testes não dependem de globais Foundry.
- O lote inicial executa apenas nove presets; famílias restantes devem ser adicionadas com schema e testes.
- Transação multi-Document real ainda precisa de autoridade GM/socket e compensação, pois o Foundry não oferece atomicidade geral entre Documents.
- A migração para TypeScript pode ocorrer por módulos, após o smoke test do V14 definir as APIs públicas efetivamente disponíveis.
