# ADR 0001 — Runtime, persistência e compatibilidade Foundry

- Status: alterado pela descoberta do runtime Foundry 14.368; validação funcional pendente
- Data: 2026-12-08

## Contexto

O repositório continha apenas o README inicial. Não havia pré-alpha, manifesto, schemas, assets,
testes ou instância Foundry disponível. O sistema deve ser nativo, manter regras puras separadas
do VTT e não importar dados ou código do D&D5e.

## Decisão

1. Usar JavaScript ESM e Node.js 20+ para testes e build, sem dependências externas nesta etapa.
2. A versão 0.2.0 adotou o Foundry 13 como baseline inicial. O primeiro teste de instalação revelou
   que o runtime do usuário é Foundry 14 build 368, no qual o pacote era instalado, mas marcado
   indisponível para criação de mundo.
3. A versão 0.3.0 passa a declarar `type: system`, `documentTypes`, o bloco moderno `grid` e
   compatibilidade `minimum/verified: 14.368`. O registro de ficha usa
   `foundry.documents.collections.Actors`, conforme a API do V14.
4. Persistir dados do personagem e conteúdo nos documentos Actor/Item do próprio Foundry. Valores
   calculados (PA, passivos, PEN máximo, PS máximo e disponibilidade de perícia) são derivados.
5. Usar `template.json` para os modelos iniciais e a API pública de registro de Actor/sheet do
   major 13. Isolar essas chamadas em `src/foundry`, permitindo substituição localizada se a
   validação real revelar depreciação.
6. Manter regras puras em `src/domain`, sem globais Foundry. O ITM Studio começa como sandbox
   somente leitura e não oferece publicação ou execução arbitrária.
7. Migrações serão versionadas por `schemaVersion`. A etapa atual cria a versão 1; nenhuma
   migração destrutiva é necessária porque não havia dados anteriores no repositório.

## Consequências

- O domínio pode ser validado no CI sem licença Foundry.
- A ficha precisa do roteiro manual antes de qualquer release público.
- Builds diferentes de 14.368 ainda exigem validação explícita antes de ampliar a faixa.
- Processos de publicação, migração transacional e conteúdo definitivo permanecem fora do escopo.
