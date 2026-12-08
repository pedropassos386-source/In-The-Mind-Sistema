# ADR 0003 — autoridade GM, segredos e Studio visual

Status: parcialmente substituído pelo ADR 0004; validação Foundry bloqueada • 08/12/2026.

Nota 0.6: a decisão 3 abaixo descreve o protótipo 0.5. O canal de pedidos de jogador foi removido
porque não oferece identidade confiável ao handler; comandos sensíveis agora são locais ao GM.
O schema atual é 6. As demais decisões históricas permanecem registradas.

## Contexto

BT era editável diretamente, compras usavam estado calculado no cliente e a fixture estática continha uma definição marcada como secreta. Isso impedia playtest confiável. O runtime Foundry licenciado não está disponível neste ambiente.

## Decisão

1. Toda progressão usa `progression.version`. O cliente envia intenção e versão esperada; o GM recarrega o Actor, revalida e aplica. Comandos por Actor são serializados numa fila para reduzir corrida entre duas abas.
2. Promoção BT é sequencial, debita o custo incremental da tabela PT, registra proveniência e só pode ser revertida pelo custo histórico. O formulário não contém campo editável de BT e o hook recusa update comum.
3. Jogadores podem solicitar somente promoção e compra. Concessão Alfa, estornos e publicação exigem execução local do GM. O socket não é segurança server-side: Foundry continua sendo uma aplicação colaborativa de clientes; o GM é a autoridade disponível.
4. Definições secretas não ficam em JSON estático. Conteúdo confidencial publicado é Item de mundo com ownership padrão `NONE`. Payload de jogador é sanitizado; placeholder preserva somente posição e rótulo genérico, sem id real.
5. Studio visual edita somente Habilidades e Árvores nesta etapa. JSON permanece modo avançado. Serialização é determinística e fundos aceitam apenas caminhos locais do sistema.
6. Schema Actor v3 adiciona versão otimista e rascunho retomável do wizard. Migração é idempotente e não concede pontos.

## Riscos e consequências

- Socket, ownership, fila, refresh e dois usuários precisam de teste real no V14; permanecem `BLOCKED`.
- Um usuário com console e permissão de dono opera no modelo de confiança do Foundry; não há servidor externo nem promessa de isolamento hostil.
- Publicações existentes não são reescritas. Migração v3 adiciona campos, mas rollback de versão exige backup do mundo.
- Layout visual e acessibilidade precisam de captura real nas resoluções do checklist.
