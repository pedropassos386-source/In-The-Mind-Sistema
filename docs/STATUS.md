# STATUS — lacunas e checkpoint

Atualizado em 08/12/2026. Branch: `feat/itm-foundry-alpha`. Pacote: `0.4.0-alpha.1`.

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
| ITM-RUNTIME | Validação Foundry licenciada multiusuário | Build, testes puros e checklist manual | O pacote abre sem erros no Foundry 14.368/14.371? |

## Gates

| Gate | Estado | Evidência |
|---|---|---|
| G0 | PASS | Base inventariada; branch separada; ADRs; fontes 0.2 consultadas; baseline preservada. |
| G1 | PARTIAL | Sistema instalável manualmente, Actor/ficha/schema 2, identidade, tokens visuais e migração idempotente. Wizard e smoke real bloqueados. |
| G2 | PASS em domínio / BLOCKED em runtime | PA/BT/PT/PIR, A01, 70 perícias, carteiras Alfa, atributos 27 pontos, ledger e testes. |
| G3 | PARTIAL | Custos PEN, expressões allowlist, presets iniciais, preview e rollback. Ataque/dano/autoridade multiusuário pendentes. |
| G4 | PARTIAL | Studio salva rascunho, valida, simula e publica snapshot; árvore demo AND/OR/cross-ref/segredo e compra transacional de nó. Editor gráfico visual completo pendente. |
| G5–G10 | NOT RUN | Exigem expansão vertical e validação em Foundry/playtest; não declarados prontos. |

## Próxima tarefa exata

Executar o ZIP em um Foundry VTT 14.368 licenciado, capturar erros de console, validar Actor CRUD, concessão Alfa, compra de nó e Studio com GM/jogador. Em seguida adicionar autoridade GM/socket e teste real de concorrência para transações multiusuário.
