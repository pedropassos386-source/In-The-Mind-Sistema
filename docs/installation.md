# Instalação e validação local da Alfa

## Build

```bash
npm run check
npm run package
```

O build é gerado em `dist/in-the-mind/` e o ZIP de revisão em `release/in-the-mind-v0.5.0-alpha.0.zip`.
Extraia o ZIP em `Data/systems/in-the-mind`, mantendo `system.json` na raiz, reinicie o Foundry e
selecione o sistema ao criar um mundo de teste.

## Instalação por manifesto

No Foundry, abra **Game Systems → Install System** e informe:

```text
https://raw.githubusercontent.com/pedropassos386-source/In-The-Mind-Sistema/main/system.json
```

O download aponta para o ZIP versionado diretamente na `main`; não foi criada tag nem GitHub Release.

## Roteiro manual obrigatório no Foundry

1. Confirmar que o sistema aparece sem aviso de manifesto inválido.
2. Criar um mundo usando In The Mind e observar o console desde o bootstrap.
3. Criar um Actor do tipo `character`.
4. Abrir a ficha e confirmar 8 atributos, 70 perícias e as cinco áreas aprovadas.
5. Alterar FOR para 9, fechar e reabrir; confirmar PA -1 e persistência do valor.
6. Alterar INT/SAB e usar **Inicializar derivados**; confirmar SAN e PS.
7. Definir CON 14, nível 3 e BT Vigor 2; confirmar PEN máximo 23.
8. Rolar uma perícia e Resistir; conferir fórmula e decomposição no chat, sem BT em Resistir.
9. Confirmar que técnica bloqueada está indisponível e perícia comum bloqueada rola apenas PA.
10. Abrir **Configurações → ITM Studio** como GM; validar e simular o fixture declarativo.
11. Publicar por clique explícito e confirmar a criação de um Item `contentDefinition` versionado.
12. Salvar, fechar e reabrir a ficha; confirmar ausência de erro e concessões duplicadas.
13. Repetir como jogador; Studio, publicação, edição alheia e nó secreto devem ficar indisponíveis.

O manifesto declara 14.368 como versão mínima e omite `verified` até o runtime real; o roteiro acima continua sendo o
gate funcional antes de considerar a Alfa validada integralmente. Testes Node não substituem o runtime.
