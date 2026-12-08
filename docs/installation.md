# Instalação e validação local

## Build

```bash
npm run check
```

O pacote instalável é gerado em `dist/in-the-mind/`. Para um Foundry VTT 13 local e licenciado,
copie ou vincule essa pasta para `Data/systems/in-the-mind`, reinicie o Foundry e habilite o
sistema ao criar um mundo de teste.

## Instalação por manifesto

No Foundry, use **Game Systems → Install System** e informe:

```text
https://github.com/pedropassos386-source/In-The-Mind-Sistema/releases/download/v0.2.0/system.json
```

O manifesto referencia o arquivo `in-the-mind-v0.2.0.zip` publicado na mesma GitHub Release.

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

Até esse roteiro ser executado, o projeto não declara nenhuma versão como `verified`.
