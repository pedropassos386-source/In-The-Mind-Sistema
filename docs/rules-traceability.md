# Matriz de rastreabilidade — Alfa G0–G4

| Regra / requisito | Estado | Implementação | Teste |
|---|---|---|---|
| 8 atributos; HON sem PA | Aprovado | `src/domain/catalog.js`, `attributes.js` | `catalog.test.js`, `core-rules.test.js` |
| PA = piso((atributo−10)/2) | Aprovado | `src/domain/attributes.js` | PA 9/10/30 e HON |
| 70 perícias | Aprovado | `src/domain/catalog.js` | contagem e distribuição 8/10/8/11/10/13/10 |
| BT 0–5 e PT acumulado | Aprovado | `src/domain/training.js` | custos 0/1/3/6/10/15 |
| Bloqueios comum/técnica | Aprovado; A09 pendente para queda posterior | `training.js`, ficha | bloqueada comum/técnica |
| Resistir = 1d20 + PA + PIR | Aprovado | `src/domain/rolls.js`, ficha | BT excluído |
| A01 vantagem/desvantagem | Aprovado | `src/domain/modifiers.js` | cancelamento |
| A01 auxiliares +3/−3 | Aprovado | `src/domain/modifiers.js` | limites separados e causa única |
| Um suporte imediato | Aprovado | `src/domain/modifiers.js` | seleção única |
| SAN inicial e PS máximo | Aprovado | `src/domain/attributes.js`, Actor | fórmula e limites básicos |
| PEN máximo | Aprovado | `src/domain/energy.js`, Actor | CON 14 / nível 3 / BT 2 = 23 |
| Sobretaxa ao entrar negativo | Aprovado | `src/domain/energy.js` | transição única |
| Recuperação paga dívida | Aprovado | `src/domain/energy.js` | −8 + 12 = 4 |
| Tolerância PEN intermediária | Pendente | catálogo `unresolved`, sem automação | catálogo desativado |
| PAI/PHI e taxas | Proposta | campos visíveis desativados | catálogo desativado |
| Cinco áreas | Aprovado | template da ficha | presença estática |
| ITM Studio e grafo AND/OR | Estrutura técnica | `src/domain/studio.js`, sandbox | validação, ciclo e segurança |
| Carteiras Alfa e atributos 27 pontos | Design delegado/playtest | `progression.js` | snapshots e orçamento |
| Ledger, grant e estorno | Design delegado | `progression.js` | idempotência, saldo e custo histórico |
| Pré-requisitos AND/OR/n-of/exclusão | Design delegado | `prerequisites.js` | combinações e conflitos |
| Fórmulas e execução declarativa | Arquitetura | `engine/formula.js`, `ability.js` | allowlist, preview e rollback |
| Horror e limiares SAN | Aprovado conforme fonte 0.2 | `sanity.js` | graus, perdas, faixas e zero |
| Descansos 1h/8h/42h | Aprovado com pendências marcadas | `rest.js` | PV, exaustão, PEN e PS=0 |
| Integridade D≤I≤O | Design delegado sobre regra recuperada | `equipment.js` | desgaste, reparo e restauração |
| Dado de Acontecimentos | Aprovado/parametrizado | `events.js` | extremo selecionado e deduplicação |
| Classes/raças definitivas | Não homologadas | estados vazios e contratos do Studio | nenhuma definição canônica |
| Promoção BT com débito PT | Aprovado + arquitetura transacional | `skill-progression.js`, comandos GM e ficha | preview, promoção, bloqueios, concorrência e estorno |
| Autoridade e versão otimista | Decisão técnica | `engine/authority.js`, `foundry/authority.js` | GM obrigatório, stale state e fila por Actor |
| Segredo real | Decisão de segurança | Items ownership `NONE`, `secrets.js`; fixture sem definição secreta | ausência de id/título/efeitos/requisitos no payload |
| Studio visual Habilidade/Árvore | Design delegado | `studio/editor.js`, `studio/app.js`, template | serialização, steps, nós, arestas, N-of e fundo seguro |
| Wizard mínimo | Design delegado | `creation.js`, `foundry/wizard.js` | Oficial sem grants, Alfa 27 pontos e idempotência |

Os arquivos-fonte anexados pelo usuário são a referência normativa. O catálogo JSON registra
status e fonte, mas não substitui o livro nem promove exemplos a regras.
