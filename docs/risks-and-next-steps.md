# Riscos e próximos passos — 0.6

## Bloqueios atuais

- Não há Foundry licenciado neste ambiente. Bootstrap, CRUD, migração, renderização e persistência
  ainda precisam ser executados em 14.368 e, preferencialmente, no estável 14.371.
- O arquivo solicitado `ITM_Codex_Master_Prompt.md` não foi encontrado nos anexos acessíveis. A
  ordem 0.6, as regras 0.2, o plano e o livro revisado foram consultados; a ausência é registrada
  sem presumir seu conteúdo.
- Fórmulas pendentes de CA/dano, política de dados descartados, A02–A22 e tolerância PEN não foram
  inventadas. Taxas e catálogos não homologados continuam desligados.

## Riscos controlados

- APIs Foundry permanecem isoladas em `src/foundry`; regras puras não dependem do VTT.
- Operações sensíveis são locais ao GM. Hooks e permissões do cliente não formam uma fronteira
  server-side contra usuário hostil; o sistema segue o modelo colaborativo do Foundry.
- Conteúdo publicado é snapshot versionado; rascunhos não alteram versões em uso.
- Segredos usam ownership `NONE` e projeção sanitizada. O teste real deve inspecionar rede e HTML.
- Conteúdo experimental é rotulado e desativado por padrão; classe/raça não são definitivas.
- Transações entre Documents usam validação, idempotência e compensação, não atomicidade de banco.

## Próximos gates

1. Rodar `docs/DEMO_CHECKLIST.md` com GM e jogador em uma cópia de mundo 0.5.
2. Registrar versão exata, console, screenshots e PASS/FAIL/BLOCKED em `docs/TEST_REPORT.md`.
3. Corrigir somente incompatibilidades observadas e repetir migração/reload desde o backup.
4. Homologar conteúdo ou preencher fórmulas apenas após decisão explícita de regras.
5. Depois dos gates, considerar tag/release imutável; o canal da `main` já distribui manifesto e ZIP.
