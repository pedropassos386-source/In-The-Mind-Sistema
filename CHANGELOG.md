# Changelog

## 0.6.1-alpha.0 — 2026-12-08

- declara compatibilidade `verified: 14` para o sistema ficar disponível no seletor de mundos V14;
- incrementa a versão e o nome do ZIP para invalidar o cache da instalação 0.6.0;
- preserva o mínimo exato 14.368 e o canal de manifesto da `main`.

## 0.6.0-alpha.0 — 2026-12-08

- restringe mutações sensíveis ao GM local porque o socket nativo não autentica o remetente;
- protege campos críticos, elimina escrita redundante e separa inicialização de recálculo sem cura;
- migra PT legado com backup, controla nível por marcos e amplia o Actor até o schema 6;
- adiciona catálogo canônico de conteúdo em Items, SemVer, snapshots imutáveis, revisão, arquivo e import/export;
- conecta árvore/habilidade publicadas à atribuição, aquisição, execução e persistência versionada;
- adiciona controles visuais de árvore, FilePicker seguro, estados textuais e identidade acessível;
- adiciona editores demonstrativos de classe/raça e wizard retomável de nove etapas;
- corrige ITM-REG-028, adiciona tabela de acontecimentos e pipeline de ataque parametrizado;
- adiciona inventário transacional puro e CI para testes, conteúdo, manifesto e ZIP reproduzível;
- distribui manifesto e ZIP versionado pela `main`;
- mantém o teste de runtime Foundry real registrado como `BLOCKED`.

## 0.5.0-alpha.0 — 2026-12-08

- substitui edição direta de BT por promoção PT transacional com preview e estorno histórico;
- adiciona comandos GM, versão otimista, fila por Actor e bloqueio de update direto;
- remove definição secreta da fixture estática e sanitiza payloads não autorizados;
- entrega editores visuais iniciais de Habilidade e Árvore, mantendo JSON como modo avançado;
- adiciona wizard retomável de cinco etapas e migração Actor schema v3;
- mantém runtime Foundry real como bloqueado; distribui manifesto e ZIP pela `main`, sem tag ou release.

## 0.4.0 — 2026-12-08

- alinha o manifesto ao formato oficial do Foundry V14, com versão estável e compatibilidade de geração;
- publica manifesto da `main` e ZIP versionado para instalação no Foundry;
- adiciona perfil Oficial/Alfa, identidade, cinco carteiras e schema de Actor v2;
- adiciona ledger idempotente, custos Alfa e pré-requisitos de grafo;
- adiciona engine declarativa segura, simulador e rollback;
- transforma o ITM Studio em editor de rascunho com publicação explícita de snapshot;
- adiciona árvore experimental de sobrevivência com 15 nós e presets lote 1;
- adiciona serviços puros para SAN, descanso, reservas, integridade e acontecimentos;
- adiciona migração idempotente, validação de conteúdo, pacote ZIP e relatórios de gate/teste;
- mantém classes e raças definitivas fora do catálogo.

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
