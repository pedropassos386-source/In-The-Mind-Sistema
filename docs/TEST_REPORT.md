# Relatório de testes

Data: 08/12/2026 • ambiente: Node.js no Codex Cloud • alvo declarado: Foundry 14.368.

| Categoria | Estado | Comando/evidência |
|---|---|---|
| Baseline antes das alterações | PASS | `npm run check`: 42 testes, 0 falhas. |
| Sintaxe/lint | PASS | `npm run lint`: 51 arquivos validados. |
| Unitários e contratos | PASS | `npm test`: 66 testes, 0 falhas. |
| Conteúdo | PASS | `npm run validate:content`: 18 regras, 15 nós, 9 presets. |
| Build | PASS | `npm run build`: `dist/in-the-mind`. |
| Pacote manual | PASS | `npm run package`: ZIP com `system.json` na raiz. |
| Foundry init/setup/ready real | BLOCKED | Nenhum executável/licença Foundry localizado no ambiente; não baixado por restrição de licença. |
| CRUD e persistência real | NOT RUN | Requer mundo de teste. |
| GM + jogador / concorrência | NOT RUN | Requer dois usuários no runtime real. |
| Capturas 1280×720, 1920×1080, ~680px | NOT RUN | Requer renderização real do Foundry. |
| Playtest e balanceamento | NOT RUN | Perfil Alfa não é declarado balanceado. |

Novos casos: preview e promoção BT, saldo insuficiente, técnica bloqueada, mutação direta recusada, estorno pelo custo histórico, duas tentativas concorrentes, versão obsoleta, comandos GM, concessão Alfa, compra/estorno de nó, dependentes, segredo sanitizado, editor determinístico, fundo local seguro, migração v3 e wizard retomável sem concessão duplicada.

Limite explícito: testes Node e stubs de bootstrap não equivalem a uma execução real no Foundry.
