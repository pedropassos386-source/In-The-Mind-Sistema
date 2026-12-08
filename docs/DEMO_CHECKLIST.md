# Roteiro de demonstração (10–15 minutos)

1. Registre versão/build exatos do Foundry, instale o ZIP local e crie um mundo com o sistema In The Mind.
2. Em configurações, escolha `Oficial 0.2` ou `Alfa experimental` e explique o aviso.
3. Crie um Actor `character`, abra a ficha e preencha identidade e atributos.
4. Use **Inicializar derivados** e confira SAN, PS e PEN.
5. Abra Perícias; confirme que BT não é campo editável. Treine um grau, confira preview/custo/PT/ledger, tente duas abas e estorne como GM.
6. Abra Sobrevivência e mostre a árvore demo, o nó secreto apenas como GM e as cinco carteiras.
7. Abra o ITM Studio, edite a habilidade pelo formulário visual, pesquise/reordene presets e valide; JSON fica apenas no modo avançado.
8. Simule a habilidade: confira PEN 2→−7, PV e log; provoque erro e confira rollback. Na árvore, teste pan/zoom, drag, arestas e serialização.
9. Publique explicitamente o snapshot e confira o Item `contentDefinition` criado no mundo.
10. Feche/reabra Actor e Studio; confirme persistência e ausência de concessões duplicadas.
11. Entre como jogador e confirme que Studio/publicação ficam restritos; inspecione payload/rede e confirme que id, título, efeito e requisitos secretos não chegam.
12. Desligue o GM, tente comprar/treinar e confirme erro útil; reconecte, recarregue o mundo e valide persistência.
13. Registre console, warnings, versão/build e resultado em `docs/TEST_REPORT.md` como PASS/FAIL/BLOCKED.

Ataque, crítico/durabilidade, alimentação e descanso ainda são serviços puros, não um fluxo completo de UI; não demonstrar como concluídos. Testes Node/stub não substituem esta lista.
