# In The Mind para Foundry VTT

Alfa de desenvolvimento do sistema nativo **In The Mind**, sem dependência de D&D5e.

A versão `0.6.0-alpha.0` evolui a base 0.5 e entrega partes verificáveis dos Gates A–G:

- manifesto, bootstrap e localização pt-BR;
- modelos iniciais de Actor e Item;
- ficha de personagem com recursos, atributos, 70 perícias e cinco áreas de progressão;
- núcleo puro de PA, BT/PT, Resistir, vantagem/desvantagem, A01, SAN/PS e PEN;
- cinco carteiras, ledger idempotente, pré-requisitos AND/OR/n-of e perfil Alfa isolado;
- engine declarativa inicial com fórmulas allowlist, preview e rollback;
- ITM Studio com catálogo de Items, múltiplos rascunhos, validação, importação/exportação e snapshots imutáveis;
- treinamento de perícias e compra/estorno de nós com ledger, confirmação e versão otimista;
- comandos locais e seriados pelo GM para concessões, compras, criação, nível, atribuição e execução;
- editor visual de Habilidade/Árvore com snapping, undo/redo, FilePicker, catálogo e publicação ponta a ponta;
- editores de classe e raça estritamente demonstrativos, sem conteúdo homologado;
- wizard retomável de nove etapas com seleção versionada opcional de classe/raça;
- correção ITM-REG-028, editor de tabelas e pipeline parametrizado de ataque/compensação;
- inventário transacional puro com equipamento, consumo, desgaste, reparo e transferência planejada;
- segredos removidos das fixtures estáticas e payloads sanitizados;
- árvore demonstrativa de sobrevivência, SAN, descanso, equipamentos e acontecimentos em domínio puro;
- testes automatizados, build reproduzível e documentação de rastreabilidade.

Classes, raças e habilidades definitivas não fazem parte desta entrega. Parâmetros pendentes ou
experimentais são identificados e não se tornam regra oficial.

Por segurança, esta revisão não aceita comandos sensíveis de jogador pelo socket nativo: o handler
não recebe identidade confiável do remetente. Compras, criação, evolução e execução persistente ficam
locais ao GM até existir um mecanismo autenticado e testado no runtime.

## Desenvolvimento

Requer Node.js 20 ou superior. Não há dependências de runtime externas.

```bash
npm test
npm run lint
npm run build
npm run validate:content
npm run package
```

O build é gerado em `dist/in-the-mind/`. Consulte [docs/installation.md](docs/installation.md)
para instalação local e [docs/rules-traceability.md](docs/rules-traceability.md) para a relação
entre regras, código e testes.

## Instalação da revisão

Gere e instale o ZIP local:

```bash
npm run ci
```

O arquivo fica em `release/in-the-mind-v0.6.0-alpha.0.zip`. Para instalar diretamente pelo Foundry,
use o manifesto abaixo em **Game Systems → Install System**:

```text
https://raw.githubusercontent.com/pedropassos386-source/In-The-Mind-Sistema/main/system.json
```

Veja [docs/installation.md](docs/installation.md) para atualização e recuperação.

## Estado da compatibilidade

O pacote exige **Foundry VTT 14 build 368** e segue o formato oficial da geração 14.
Abertura, salvamento, migração, UI e multiusuário continuam `BLOCKED` até o roteiro no runtime licenciado.
Veja [docs/STATUS.md](docs/STATUS.md) e [docs/TEST_REPORT.md](docs/TEST_REPORT.md).
