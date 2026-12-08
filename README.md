# In The Mind para Foundry VTT

Alfa de desenvolvimento do sistema nativo **In The Mind**, sem dependência de D&D5e.

Esta branch de revisão evolui as etapas 01 e 02 e entrega partes verificáveis dos Gates G0–G5:

- manifesto, bootstrap e localização pt-BR;
- modelos iniciais de Actor e Item;
- ficha de personagem com recursos, atributos, 70 perícias e cinco áreas de progressão;
- núcleo puro de PA, BT/PT, Resistir, vantagem/desvantagem, A01, SAN/PS e PEN;
- cinco carteiras, ledger idempotente, pré-requisitos AND/OR/n-of e perfil Alfa isolado;
- engine declarativa inicial com fórmulas allowlist, preview e rollback;
- ITM Studio com rascunho de mundo, validação, simulação e publicação explícita de snapshot;
- treinamento de perícias e compra/estorno de nós com ledger, confirmação e versão otimista;
- comandos seriados pelo GM para concessões, compras e publicação;
- editor visual inicial de Habilidade/Árvore e wizard mínimo retomável;
- segredos removidos das fixtures estáticas e payloads sanitizados;
- árvore demonstrativa de sobrevivência, SAN, descanso, equipamentos e acontecimentos em domínio puro;
- testes automatizados, build reproduzível e documentação de rastreabilidade.

Classes, raças e habilidades definitivas não fazem parte desta entrega. Parâmetros pendentes ou
experimentais são identificados e não se tornam regra oficial.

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

## Instalação por manifesto

No Foundry, abra **Game Systems → Install System** e use:

```text
https://raw.githubusercontent.com/pedropassos386-source/In-The-Mind-Sistema/main/system.json
```

O ZIP também pode ser gerado localmente com `npm run package`.

## Estado da compatibilidade

O pacote exige **Foundry VTT 14 build 368** e segue o formato oficial da geração 14.
Abertura, salvamento, migração, UI e multiusuário continuam `BLOCKED` até o roteiro no runtime licenciado.
Veja [docs/STATUS.md](docs/STATUS.md) e [docs/TEST_REPORT.md](docs/TEST_REPORT.md).
