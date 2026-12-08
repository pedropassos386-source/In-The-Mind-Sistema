# In The Mind para Foundry VTT

Alfa de desenvolvimento do sistema nativo **In The Mind**, sem dependência de D&D5e.

Esta branch evolui as etapas 01 e 02 e entrega partes verificáveis dos Gates G0–G4:

- manifesto, bootstrap e localização pt-BR;
- modelos iniciais de Actor e Item;
- ficha de personagem com recursos, atributos, 70 perícias e cinco áreas de progressão;
- núcleo puro de PA, BT/PT, Resistir, vantagem/desvantagem, A01, SAN/PS e PEN;
- cinco carteiras, ledger idempotente, pré-requisitos AND/OR/n-of e perfil Alfa isolado;
- engine declarativa inicial com fórmulas allowlist, preview e rollback;
- ITM Studio com rascunho de mundo, validação, simulação e publicação explícita de snapshot;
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

## Instalação da Alfa

Esta branch não publica automaticamente. Gere o ZIP com `npm run package` e instale-o manualmente.
O pacote Alfa omite `manifest` e `download` deliberadamente até existir release autorizada. A release
pública anterior 0.3.0 não contém os recursos Alfa desta branch.

## Estado da compatibilidade

O manifesto tem mínimo conservador em **Foundry VTT 14 build 368**, versão informada pelo usuário.
A Alfa omite `verified` até o smoke test real: abertura,
salvamento, migração e multiusuário permanecem bloqueados até execução no runtime licenciado.
Veja [docs/STATUS.md](docs/STATUS.md) e [docs/TEST_REPORT.md](docs/TEST_REPORT.md).
