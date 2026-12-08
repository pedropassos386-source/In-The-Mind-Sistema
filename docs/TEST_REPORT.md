# Relatório de testes

Data: 08/12/2026 • ambiente: Node.js no Codex Cloud • alvo declarado: Foundry 14.368.

| Categoria | Estado | Comando/evidência |
|---|---|---|
| Sintaxe/lint | PASS | `npm run lint`: 37 arquivos validados. |
| Unitários e contratos | PASS | `npm test`: 42 testes, 0 falhas. |
| Conteúdo | PASS | `npm run validate:content`: 18 regras, 15 nós, 9 presets. |
| Build | PASS | `npm run build`: `dist/in-the-mind`. |
| Pacote manual | PASS | `npm run package`: ZIP com `system.json` na raiz. |
| Foundry init/setup/ready real | BLOCKED | Aplicativo/licença Foundry não disponível neste ambiente. |
| CRUD e persistência real | NOT RUN | Requer mundo de teste. |
| GM + jogador / concorrência | NOT RUN | Requer dois usuários no runtime real. |
| Capturas 1280×720, 1920×1080, ~680px | NOT RUN | Requer renderização real do Foundry. |
| Playtest e balanceamento | NOT RUN | Perfil Alfa não é declarado balanceado. |

Casos unitários cobertos: PA/HON, 70 perícias, SAN/PS, BT/PT, A01, Resistir sem BT, PEN e dívida, carteiras Alfa 1/5/10/20, atributos 27 pontos, ledger/idempotência/estorno, pré-requisitos AND/OR/n-of, exclusividade, compra de nó, fórmulas seguras, engine/rollback, SAN/horror, descanso sem PS, reservas, D≤I≤O, acontecimentos e migração.

Limite explícito: testes Node e stubs de bootstrap não equivalem a uma execução real no Foundry.
