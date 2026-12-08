# ADR 0001 — Runtime, persistência e compatibilidade Foundry

- Status: aceito para desenvolvimento; validação real pendente
- Data: 2026-12-08

## Contexto

O repositório continha apenas o README inicial. Não havia pré-alpha, manifesto, schemas, assets,
testes ou instância Foundry disponível. O sistema deve ser nativo, manter regras puras separadas
do VTT e não importar dados ou código do D&D5e.

## Decisão

1. Usar JavaScript ESM e Node.js 20+ para testes e build, sem dependências externas nesta etapa.
2. Adotar o Foundry VTT 13 como baseline mínimo. A consulta direta à página oficial de releases
   retornou HTTP 403 neste ambiente. Como sinal secundário, os tipos comunitários publicados no
   npm apontavam o major 13 como `latest` e o major 14 somente como `beta` em 2026-12-08.
3. Não declarar `verified` ou `maximum` no manifesto antes de um teste em instância licenciada,
   conforme o Gate 0. A compatibilidade exata continua um gate explícito, não uma afirmação.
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
- Atualização para o major 14 exigirá ADR e matriz de compatibilidade próprios.
- Processos de publicação, migração transacional e conteúdo definitivo permanecem fora do escopo.
