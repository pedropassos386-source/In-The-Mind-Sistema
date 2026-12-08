# In The Mind para Foundry VTT

Implementação inicial do sistema nativo **In The Mind**, sem dependência de D&D5e.

Esta branch cobre as etapas 01 e 02 do plano técnico:

- manifesto, bootstrap e localização pt-BR;
- modelos iniciais de Actor e Item;
- ficha de personagem com recursos, atributos, 70 perícias e cinco áreas de progressão;
- núcleo puro de PA, BT/PT, Resistir, vantagem/desvantagem, A01, SAN/PS e PEN;
- esqueleto seguro do ITM Studio com conteúdo fictício desativado em sandbox;
- testes automatizados, build reproduzível e documentação de rastreabilidade.

Classes, raças e habilidades definitivas não fazem parte desta entrega. Parâmetros pendentes ou
experimentais não afetam o jogo.

## Desenvolvimento

Requer Node.js 20 ou superior. Não há dependências de runtime externas.

```bash
npm test
npm run lint
npm run build
```

O build é gerado em `dist/in-the-mind/`. Consulte [docs/installation.md](docs/installation.md)
para instalação local e [docs/rules-traceability.md](docs/rules-traceability.md) para a relação
entre regras, código e testes.

## Instalação por manifesto

No Foundry, abra **Game Systems → Install System**, cole a URL abaixo em **Manifest URL** e
confirme a instalação:

```text
https://raw.githubusercontent.com/pedropassos386-source/In-The-Mind-Sistema/codex/etapas-01-02/system.json
```

## Estado da compatibilidade

O manifesto atual é destinado ao **Foundry VTT 14 build 368**, versão informada pelo primeiro
usuário de teste. Ele usa o schema de manifesto do V14 e o registro de fichas da coleção moderna.
A abertura, o salvamento e a reabertura da ficha ainda devem ser confirmados no runtime licenciado.
