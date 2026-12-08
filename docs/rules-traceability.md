# Matriz de rastreabilidade — etapas 01 e 02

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
| Classes/raças definitivas | Fora do escopo | placeholders apenas | ausência de tipos definitivos |

Os arquivos-fonte anexados pelo usuário são a referência normativa. O catálogo JSON registra
status e fonte, mas não substitui o livro nem promove exemplos a regras.
