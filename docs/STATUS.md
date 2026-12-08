# STATUS — lacunas e checkpoint

Atualizado em 08/12/2026. Branch: `codex/itm-0.6-integrated`. Pacote de revisão: `0.6.0-alpha.0`.

## Lacunas de regra que permanecem visíveis

| ID | Impacto | Solução provisória | Pergunta de validação |
|---|---|---|---|
| ITM-REG-001–015 | Progressão/energia incompletas | Campos parametrizados e decisões manuais | Quais versões integrais prevalecem? |
| A02–A22 | Caps de dano, CA, deslocamento, ação e CD | Engine não impõe limites inventados | Quais limites foram aprovados? |
| ITM-PEN-TOLERANCE | Tolerância e graus intermediários | Sobretaxa base aprovada; exceções desligadas | Qual base e escala por grau? |
| ITM-COMBAT | PV, CA, crítico e magia específicos | Rolagens básicas; fórmula do autor/GM | Quais fórmulas finais devem ser canônicas? |
| ITM-SURVIVAL-RATES | PAI/PHI, taxas e privação | Reservas e taxas parametrizadas; perfil oficial desligado | Quais taxas e intervalos finais? |
| ITM-EQUIPMENT | Qualidade, desgaste e integridade finais | Invariante D≤I≤O e valores fornecidos pelo conteúdo | Quais gatilhos e escalas finais? |
| ITM-HERO-PATH | Estágios, queda, redenção e custos | Carteira PCH independente de HON; sem automação moral | Quais estágios e compromissos? |
| ITM-CONTENT | Classes, raças, economia, criaturas e magia | Editores/contratos e exemplos isolados | Quais catálogos serão homologados? |
| ITM-RUNTIME | Validação Foundry licenciada multiusuário | Build, stubs, pacote e checklist reproduzível | O pacote abre sem erros no Foundry 14.368/14.371? |

## Gates 0.6

| Gate | Estado | Evidência |
|---|---|---|
| A — baseline/segurança | PARTIAL / runtime BLOCKED | Baseline 66/66; guard ampliado; socket sensível removido; criação/nível/derivados/migração PT testados. Hooks não são fronteira server-side e exigem Foundry real. |
| B — conteúdo/Studio conectado | PASS em domínio / PARTIAL em adaptador | Catálogo SemVer, snapshots, dependências, ciclos, import/export, atribuição e fatia vertical persistente testados. CRUD real de Item/Actor bloqueado. |
| C — visual/cinco árvores | PARTIAL | Pan/zoom, snapping, undo/redo, duplicação/remoção, FilePicker seguro e estados textuais. Minimap, múltiplas árvores simultâneas e captura visual real pendentes. |
| D — criação/classe/raça | PARTIAL | Wizard de 9 etapas, schema 6, seleção versionada; editores demonstrativos desativados. Não há conteúdo definitivo nem regras de herança/multiclasse. |
| E — engine/combate | PARTIAL | ITM-REG-028 corrigida, tabela validada, cards integram naturais; pipeline parametrizado com confirmação/compensação testado. Fluxo Foundry completo de alvo/chat/aplicação está pendente. |
| F — sistemas gerais | PARTIAL em domínio | Inventário transacional, SAN, descanso, reservas e integridade testados. Interfaces e taxas pendentes permanecem desligadas. |
| G — testes/instalação | PASS em Node/ZIP / BLOCKED em runtime | `npm run ci`, 87 testes, build e verificação de ZIP. Foundry 14.368/14.371, multiusuário e screenshots não executados. |

## Próxima tarefa exata

Executar o ZIP 0.6 em Foundry VTT 14.368 ou 14.371 licenciado com GM e jogador. Validar migrações 4–6, catálogo de Items, imutabilidade, wizard de nove etapas, atribuição, compra/execução/reload, payload secreto, FilePicker e cards de acontecimento. Não promover o runtime sem essa evidência.
