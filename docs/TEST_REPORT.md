# Relatório de testes

Data: 08/12/2026 • ambiente: Node.js no Codex Cloud • alvo declarado: Foundry 14.368.

| Categoria | Estado | Comando/evidência |
|---|---|---|
| Baseline 0.5 antes das alterações | PASS | `npm run check`: 66 testes, 0 falhas; 51 arquivos; 18 regras; 15 nós; 9 presets. |
| Sintaxe/lint 0.6 | PASS | `npm run lint`: 68 arquivos JavaScript validados (contagem final esperada após script de ZIP). |
| Unitários e contratos 0.6 | PASS | `npm test`: 87 testes, 0 falhas. |
| Conteúdo | PASS | `npm run validate:content`: 18 regras, 15 nós, 9 presets. |
| Build | PASS | `npm run build`: `dist/in-the-mind`. |
| Pacote/manifesto | PASS | `npm run package && npm run verify:package`: 73 entradas, `system.json` 0.6 na raiz e caminhos válidos. |
| Foundry init/setup/ready real | BLOCKED | Nenhum executável/licença Foundry localizado no ambiente; não baixado por restrição de licença. |
| CRUD e persistência real | NOT RUN | Requer mundo de teste. |
| GM + jogador / concorrência | NOT RUN | Requer dois usuários no runtime real. |
| Capturas 1280×720, 1920×1080, ~680px | NOT RUN | Requer renderização real do Foundry. |
| Playtest e balanceamento | NOT RUN | Perfil Alfa não é declarado balanceado. |

Novos casos 0.6: recálculo sem cura, PT legado com backup, nível 1/5/10/15/20, campos críticos, custos inválidos, catálogo SemVer, dependências/ciclos, import/export, snapshots imutáveis, classe/raça demonstrativas, wizard com seleção fixada, aquisição namespaceada, execução/reload, eventos 1/20/contextuais/deduplicação, tabela D12, ataque/compensação, inventário/transferência e migrações 4–6.

Limite explícito: testes Node e stubs de bootstrap não equivalem a uma execução real no Foundry.

Artefato: `release/in-the-mind-v0.6.1-alpha.0.zip`
SHA-256 reproduzido em duas gerações: `1a5f918ed0bcbd117907ef31aad603975759ff7fa911cb5b4473ad9304bce98f`
