# Riscos e próximos gates

## Bloqueios atuais

- Não há instalação licenciada do Foundry neste ambiente; abertura, persistência visual e console
  ainda não foram validados no runtime real.
- A fonte oficial de releases respondeu HTTP 403. O baseline major 13 é conservador e o manifesto
  não declara `verified`.
- A02–A22, ITM-REG-001–015 e detalhes de tolerância PEN permanecem pendentes.

## Riscos controlados

- APIs Foundry estão isoladas em `src/foundry`; regras puras não dependem do VTT.
- Regras provisórias têm `enabled: false` e não participam de cálculos.
- O Studio não executa `eval`, rejeita tipos desconhecidos, detecta ciclos lógicos e não publica.
- Classes e raças aparecem somente como áreas vazias da ficha.

## Próximos passos autorizáveis

1. Executar o roteiro manual em Foundry 13 e registrar build/console.
2. Ajustar somente incompatibilidades confirmadas e então preencher `verified` com o build testado.
3. Criar fixtures de migração quando surgir um segundo `schemaVersion`.
4. Só avançar à etapa 03 após fechar os gates das etapas 01–02 e obter decisões para lacunas que
   afetem o motor transacional.
