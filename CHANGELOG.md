# Changelog

## 0.3.0 — 2026-12-08

### Corrigido

- manifesto migrado para Foundry VTT 14 build 368, com `type`, `documentTypes` e `grid` moderno;
- compatibilidade declarada para que o sistema fique disponível na criação do mundo;
- registro de fichas atualizado para `foundry.documents.collections.Actors`;
- canal de manifesto apontado para a branch de distribuição, permitindo futuras atualizações.

## 0.2.0 — 2026-12-08

### Adicionado

- projeto nativo Foundry com manifesto, bootstrap, localização pt-BR e build reproduzível;
- modelos iniciais de Actor e Item sem conteúdo definitivo de classe ou raça;
- ficha funcional com recursos, oito atributos, 70 perícias, Resistir e cinco áreas aprovadas;
- domínio puro de PA, BT/PT, SAN/PS, A01 e PEN;
- cartões de chat com decomposição de rolagem;
- catálogo versionado com estados `approved`, `provisional` e `unresolved`;
- ITM Studio inicial somente leitura, habilidade fictícia desativada e grafo AND de exemplo;
- testes automatizados, ADR, instalação, rastreabilidade e riscos.
- distribuição por manifesto e pacote ZIP preservados pela tag da GitHub Release.

### Não incluído

- classes, raças ou habilidades oficiais;
- parâmetros experimentais ativos;
- execução/publicação do Studio, migrações de mundos ou etapas 03 em diante;
- declaração de compatibilidade `verified` sem teste real no Foundry.
