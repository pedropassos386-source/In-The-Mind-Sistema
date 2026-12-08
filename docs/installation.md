# Instalação e validação local

## Build

```bash
npm run check
```

O pacote instalável é gerado em `dist/in-the-mind/`. Para um Foundry VTT 14.368 local e licenciado,
copie ou vincule essa pasta para `Data/systems/in-the-mind`, reinicie o Foundry e habilite o
sistema ao criar um mundo de teste.

## Instalação por manifesto

No Foundry, use **Game Systems → Install System** e informe:

```text
https://raw.githubusercontent.com/pedropassos386-source/In-The-Mind-Sistema/codex/etapas-01-02/system.json
```

O manifesto referencia o arquivo `release/in-the-mind-v0.3.0.zip` preservado pela tag `v0.3.0`.

Se a versão 0.2.0 estiver instalada, remova-a na tela **Game Systems**, reinicie o Setup e instale
novamente com a URL acima. A 0.2.0 era destinada ao Foundry 13 e não fica disponível no V14.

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
10. Abrir **Configurações → ITM Studio — Sandbox** como GM; confirmar conteúdo fictício
    desativado, grafo AND com duas dependências e botão de publicação indisponível.
11. Salvar, fechar e reabrir a ficha; confirmar ausência de erro no console.

O manifesto declara o build 14.368 como alvo de compatibilidade; o roteiro acima continua sendo o
gate funcional antes de considerar a ficha validada integralmente.
