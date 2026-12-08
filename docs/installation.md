# Instalação e atualização da revisão 0.6

Esta branch produz um pacote de revisão local. Ela não publica manifesto, tag ou GitHub Release e
não deve ser instalada pelo manifesto da `main`, que continua representando a versão pública 0.5.

## Gerar e validar

Requer Node.js 20 ou superior:

```bash
npm run ci
```

O comando executa lint, 87 testes, validação de conteúdo, build, empacotamento e auditoria do ZIP.
O resultado esperado é `release/in-the-mind-v0.6.0-alpha.0.zip`, com `system.json` na raiz.

## Instalar localmente no Foundry

1. Faça backup do mundo e encerre o Foundry.
2. Extraia o ZIP para `Data/systems/in-the-mind`, substituindo somente a instalação desse sistema.
3. Confirme `Data/systems/in-the-mind/system.json` — não deixe uma pasta extra entre eles.
4. Reinicie o Foundry 14.368 ou superior e crie um mundo de teste antes de abrir dados importantes.
5. Confira no console a inicialização da versão `0.6.0-alpha.0`.

## Atualizar uma cópia da 0.5

Abra primeiro uma cópia do mundo. As migrações idempotentes elevam Actors ao schema 6, preservam
campos legados em backup e convertem `trainingPoints` para a carteira PT canônica. Não reverta o
sistema e continue editando o mesmo mundo: versões antigas não conhecem os novos snapshots.

Se ocorrer erro, feche o Foundry, preserve console e mundo afetado, restaure o backup e registre o
schema anterior, o Actor/Item envolvido e os passos. Não edite manualmente o banco para “corrigir”.

## Manifesto

O `system.json` desta branch omite `manifest` e `download` intencionalmente: apontar a versão 0.6
para um ZIP ainda não publicado faria o Foundry baixar artefato divergente. Um manifesto instalável
só deve ser criado numa tag/release imutável depois do gate real no Foundry.
