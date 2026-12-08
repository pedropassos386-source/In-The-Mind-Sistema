# STATUS — lacunas e checkpoint

Atualizado em 08/12/2026. Branch de origem: `codex/gate-runtime-progression-studio`. Pacote distribuível: `0.5.0-alpha.0`.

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

## Gates

| Gate | Estado | Evidência |
|---|---|---|
| G0 | PASS | Base inventariada; branch separada; ADRs; fontes 0.2 consultadas; baseline preservada. |
| G1 | PARTIAL | Actor/ficha/schema 3, migrações idempotentes e wizard retomável. Smoke real bloqueado. |
| G2 | PASS em domínio / BLOCKED em runtime | PA/BT/PT/PIR, treinamento transacional, preview, confirmação, estorno histórico e concorrência otimista testados. |
| G3 | PARTIAL | Custos PEN, engine allowlist, comandos GM e fila por Actor. Autoridade real e desconexão precisam do runtime. |
| G4 | PARTIAL | Studio visual de Habilidade/Árvore, canvas, pan/zoom, drag, conexões, validação, simulação e publicação GM. UX real bloqueada. |
| G5 | PARTIAL | Wizard de cinco etapas, perfil Oficial/Alfa, atributos, carteiras e retomada; Alfa exige GM e evita grant duplicado. |
| G6–G10 | NOT RUN | Exigem domínios e playtest não autorizados nesta etapa. |

## Próxima tarefa exata

Executar o ZIP em um Foundry VTT 14.368+ licenciado com GM e jogador. Validar init/ready, migração v3, fila de comandos, timeout/GM offline, wizard, treinamento, segredo, Studio visual, publicação e persistência após reload. Não promover o gate sem essa evidência.
