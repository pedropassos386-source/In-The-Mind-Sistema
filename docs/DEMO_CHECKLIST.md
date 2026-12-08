# Roteiro de demonstração 0.6 (15–20 minutos)

Pré-condição: backup do mundo, Foundry 14.368 ou 14.371 licenciado, um GM e um jogador.

1. Instale o ZIP local, registre versão/build e abra o console antes de criar o mundo.
2. Crie o mundo com **In The Mind** e confirme `init`, `setup` e `ready` sem exceções.
3. Crie um Actor `character`; percorra as nove etapas do wizard, feche no meio e retome.
4. Inicialize derivados, altere nível e atributos e confirme que recalcular não cura PV/PS/PEN.
5. Migre uma cópia de Actor 0.5 com `trainingPoints`; confirme carteira PT, backup e ledger único.
6. Treine BT com saldo suficiente/insuficiente, tente duas abas e estorne pelo custo histórico.
7. Como GM, abra o ITM Studio, crie dois rascunhos, duplique um e valide SemVer/dependências.
8. Edite uma árvore: pan/zoom, snap, undo/redo, duplicação, remoção e fundo escolhido pelo FilePicker.
9. Publique um snapshot e confirme que editar o rascunho não altera a versão publicada.
10. Atribua o snapshot ao Actor; adquira um nó e confirme o identificador com versão do conteúdo.
11. Execute uma habilidade publicada, feche/reabra a ficha e confira saldo, log e persistência.
12. Role naturais 1 e 20 e um gatilho contextual; confira proposta única de acontecimento no chat.
13. Exercite um ataque parametrizado com confirmação GM; provoque falha parcial e confira compensação.
14. Entre como jogador: Studio/publicação/comandos privilegiados ficam indisponíveis e definições
    secretas não aparecem no payload, HTML, console ou rede.
15. Teste 1280×720, 1920×1080 e largura aproximada de 680px; registre console e screenshots.
16. Recarregue o mundo e repita compra/execução com GM desconectado e reconectado.
17. Registre cada resultado em `docs/TEST_REPORT.md` como PASS, FAIL ou BLOCKED.

Não apresentar como concluídos: conteúdo definitivo de classe/raça, fórmulas pendentes de CA/dano,
política de dados descartados, minimapa ou isolamento contra cliente hostil. Testes Node não
substituem este roteiro.
