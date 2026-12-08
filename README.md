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
https://github.com/pedropassos386-source/In-The-Mind-Sistema/releases/download/v0.2.0/system.json
```

## Estado da compatibilidade

O manifesto adota o Foundry VTT 13 como baseline mínimo. O código usa APIs públicas mantidas
nesse major e possui testes locais do domínio, mas o campo `verified` permanece intencionalmente
ausente até o gate manual em uma instância Foundry licenciada confirmar abertura, salvamento e
reabertura da ficha sem erros de console.
