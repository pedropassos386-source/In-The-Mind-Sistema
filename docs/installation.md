# Instalação e atualização da versão 0.6

A `main` distribui o manifesto e o ZIP reproduzível da versão `0.6.1-alpha.0`. A ausência de tag ou
GitHub Release não impede a instalação, mas a versão continua Alfa e requer backup do mundo.

## Gerar e validar

Requer Node.js 20 ou superior:

```bash
npm run ci
```

O comando executa lint, 87 testes, validação de conteúdo, build, empacotamento e auditoria do ZIP.
O resultado esperado é `release/in-the-mind-v0.6.1-alpha.0.zip`, com `system.json` na raiz.

## Instalar localmente no Foundry

1. Faça backup do mundo e encerre o Foundry.
2. Extraia o ZIP para `Data/systems/in-the-mind`, substituindo somente a instalação desse sistema.
3. Confirme `Data/systems/in-the-mind/system.json` — não deixe uma pasta extra entre eles.
4. Reinicie o Foundry 14.368 ou superior e crie um mundo de teste antes de abrir dados importantes.
5. Confira no console a inicialização da versão `0.6.1-alpha.0`.

## Atualizar uma cópia da 0.5

Abra primeiro uma cópia do mundo. As migrações idempotentes elevam Actors ao schema 6, preservam
campos legados em backup e convertem `trainingPoints` para a carteira PT canônica. Não reverta o
sistema e continue editando o mesmo mundo: versões antigas não conhecem os novos snapshots.

Se ocorrer erro, feche o Foundry, preserve console e mundo afetado, restaure o backup e registre o
schema anterior, o Actor/Item envolvido e os passos. Não edite manualmente o banco para “corrigir”.

## Manifesto

No Foundry, abra **Game Systems → Install System** e informe:

```text
https://raw.githubusercontent.com/pedropassos386-source/In-The-Mind-Sistema/main/system.json
```

O manifesto baixa `release/in-the-mind-v0.6.1-alpha.0.zip` da mesma branch. Se o Foundry mantiver
cache da 0.5, remova a instalação anterior do sistema, reinicie o aplicativo e instale novamente.
