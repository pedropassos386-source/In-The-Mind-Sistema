# Matriz de rastreabilidade — revisão 0.6

Os estados abaixo separam regra aprovada, decisão técnica e experimento. Uma implementação não
homologa conteúdo que a fonte deixou pendente.

| Regra / requisito | Estado normativo | Implementação | Evidência automatizada |
|---|---|---|---|
| 8 atributos; HON sem PA | Aprovado | `domain/catalog.js`, `attributes.js` | `catalog.test.js`, `core-rules.test.js` |
| PA = piso((atributo−10)/2) | Aprovado | `domain/attributes.js` | PA 9/10/30 e HON |
| 70 perícias; BT 0–5; PT acumulado | Aprovado | `catalog.js`, `training.js`, `skill-progression.js` | catálogo, custos, promoção, estorno e concorrência |
| Resistir = 1d20 + PA + PIR | Aprovado | `domain/rolls.js`, ficha | BT excluído; PIR validado 0–5 |
| Vantagem/desvantagem, auxiliares e suporte | Aprovado | `domain/modifiers.js` | cancelamento, limites e seleção única |
| SAN inicial, PS máximo e PEN máximo | Aprovado | `attributes.js`, `derived.js`, `energy.js` | fórmulas, limites e níveis 1/5/10/15/20 |
| Derivados não curam ao recalcular | Decisão técnica conservadora | `domain/derived.js`, autoridade | preservação de PS/PEN/PV e dívida PEN |
| Tolerância PEN intermediária | Pendente | catálogo `unresolved`, desligado | ausência de automação |
| PAI/PHI e taxas | Proposta | campos informativos desativados | catálogo desativado |
| Cinco áreas | Aprovado | ficha e catálogo de conteúdo | estrutura e projeção da árvore atribuída |
| Dado de Acontecimentos (ITM-REG-028) | Aprovado | `domain/events.js`, chat | 1 negativo, 20 positivo, contexto e deduplicação |
| Política de dados descartados em vantagem | Pendente | não automatizada | lacuna registrada; nenhum extremo inventado |
| Tabelas D6/D10/D12/D20 | Infraestrutura; D12 experimental | `domain/events.js` | validação de faixas e resolução |
| Horror e limiares SAN | Aprovado conforme fonte 0.2 | `domain/sanity.js` | graus, perdas, faixas e zero |
| Descansos 1h/8h/42h | Aprovado com pendências marcadas | `domain/rest.js` | PV, exaustão, PEN e PS=0 |
| Integridade D≤I≤O | Regra recuperada / desenho delegado | `equipment.js`, `inventory.js` | desgaste, reparo, consumo e transferência |
| Classe e raça definitivas | Não homologadas | editores demonstrativos desativados | contratos sem catálogo canônico |
| Criação em nove etapas | Decisão técnica / pontos Alfa experimentais | `creation.js`, `foundry/wizard.js` | retomada, seleção versionada e idempotência |
| Conteúdo versionado e imutável | Decisão técnica | `domain/content.js`, `foundry/content.js` | SemVer, snapshots, ciclos, import/export e atribuição |
| Pré-requisitos AND/OR/n-of/exclusão | Desenho delegado | `prerequisites.js`, Studio | combinações, conflitos e serialização |
| Fórmulas e execução declarativa | Arquitetura | `engine/formula.js`, `ability.js` | allowlist, preview e rollback |
| Ataque físico parametrizado | Infraestrutura; CA/dano pendentes | `engine/action.js` | declarar→validar→confirmar→rolar→resolver→aplicar→registrar |
| Ações transacionais multi-Actor | Decisão técnica | `engine/action.js`, `inventory.js` | idempotência e compensação de falha parcial |
| Autoridade GM e versão otimista | Decisão de segurança | `engine/authority.js`, `foundry/authority.js` | GM local, stale state e fila por Actor |
| Segredo real | Decisão de segurança | ownership `NONE`, `secrets.js` | payload sanitizado sem definição confidencial |
| Studio visual e cinco tipos de árvore | Estrutura técnica | `studio/editor.js`, `studio/app.js` | snapping, histórico, grafo e fundo local seguro |
| Fatia vertical publicada | Integração técnica | conteúdo, aquisição, ação e ficha | publicação→atribuição→compra→execução→reload |

As fontes anexadas são a referência normativa. O catálogo e os testes registram decisões, mas não
promovem exemplos, perfis Alfa ou lacunas a regras oficiais.
