# Relatório de revisão integrada 0.6

Data: 08/12/2026

Branch: `codex/itm-0.6-integrated`

Base: `main` em `95fa3d8` (versão 0.5 existente; nenhuma reconstrução do zero)

Pacote: `0.6.0-alpha.0`

## Escopo e fontes

Foram consultados integralmente a ordem 0.6, as regras-fonte 0.2 e o livro revisado 0.2; o plano
técnico também foi recuperado. O arquivo `ITM_Codex_Master_Prompt.md` citado pela ordem não estava
presente nos anexos acessíveis nem no repositório. Uma instrução colada anterior não foi tratada
como substituta. A ausência é um bloqueio documental, não uma autorização para presumir regras.

## Resultado por gate

| Gate | Estado | Entrega e evidência |
|---|---|---|
| A — baseline e segurança | PARTIAL / runtime BLOCKED | Baseline 0.5 preservada; mutações críticas protegidas; comandos sensíveis locais ao GM; criação, nível, derivados e migração PT testados. Hooks não são servidor. |
| B — conteúdo e Studio conectado | PASS em domínio / PARTIAL no Foundry | Registro tipado, SemVer, snapshots, histórico, dependências/ciclos, import/export, catálogo de rascunhos, atribuição e fatia vertical persistente. CRUD real bloqueado. |
| C — edição visual e árvores | PARTIAL | Pan/zoom, snap, undo/redo, duplicação/remoção, asset local seguro e estados por texto/cor. Minimap, cinco árvores simultâneas e prova visual pendentes. |
| D — criação, classe e raça | PARTIAL | Wizard de nove etapas, retomada, psicologia e seleção publicada. Editores de classe/raça são demonstrativos e desativados; nenhuma definição final foi criada. |
| E — engine e combate | PARTIAL | ITM-REG-028 corrigida; eventos/tabelas; pipeline de ataque parametrizado, confirmação e compensação. CA, dano e fluxo completo de alvo/chat aguardam regra/runtime. |
| F — sistemas gerais | PARTIAL em domínio | Inventário/transferência transacional, SAN, descanso, reservas e equipamento testados. UI e taxas não aprovadas seguem pendentes. |
| G — qualidade e entrega | PASS em Node/ZIP / runtime BLOCKED | `npm run ci`: 68 arquivos, 87 testes, 18 regras, 15 nós, 9 presets; ZIP com 73 entradas. Foundry e multiusuário não disponíveis. |

## Decisões aprovadas preservadas

- Atributos, PA, 70 perícias, BT/PT, Resistir, modificadores, SAN/PS/PEN e cinco áreas permanecem
  rastreados às fontes.
- Natural efetivo 1 gera acontecimento negativo e 20, positivo; o usuário não escolhe o extremo.
- Recalcular derivados nunca cura recursos nem apaga dívida PEN.
- Conteúdo publicado é imutável e personagens fixam id/versão.
- Não foram definidos conteúdo final de classe/raça, CA, dano ou tolerância PEN pendente.

## Decisões técnicas e experimentais

- Perfil Alfa, orçamento de 27 pontos, carteiras e exemplos de conteúdo continuam explicitamente
  experimentais; o conteúdo demonstrativo é desligado por padrão.
- Tabela D12 é infraestrutura experimental. A política para dados descartados por vantagem permanece
  pendente e não participa da resolução.
- Autoridade GM local, versões otimistas, idempotência, snapshots e compensação são decisões de
  arquitetura, não novas regras do RPG.
- O modelo colaborativo do Foundry não oferece isolamento contra cliente hostil. Segredo é reduzido
  por ownership e projeção, sujeito à inspeção real de rede.

## Migração e recuperação

As migrações v4–v6 são incrementais e idempotentes: preservam backup de PT legado, introduzem
referências versionadas/log de ações e campos de seleção/psicologia sem conceder conteúdo. Antes de
abrir 0.6, copie o mundo. Em falha, preserve console e banco, encerre o Foundry e restaure o backup;
não faça downgrade editando o mesmo mundo migrado.

## Fatia vertical demonstrável

1. Criar/revisar definição no Studio.
2. Publicar snapshot SemVer imutável.
3. Atribuir versão publicada ao Actor.
4. Adquirir nó após revalidar requisitos e carteira.
5. Executar habilidade publicada por ação autoritativa.
6. Reabrir o Actor e confirmar aquisição, saldo e log persistidos.

Essa sequência passa em stubs automatizados (`tests/vertical-slice.test.js`); permanece BLOCKED no
Foundry real até executar `docs/DEMO_CHECKLIST.md`.

## Comandos e resultados reproduzíveis

```text
npm run ci
Sintaxe validada em 68 arquivos.
tests 87; pass 87; fail 0
Conteúdo válido: 18 regras, 15 nós, 9 presets.
ZIP válido: release/in-the-mind-v0.6.0-alpha.0.zip (73 entradas, manifesto 0.6.0-alpha.0).

unzip -t release/in-the-mind-v0.6.0-alpha.0.zip
No errors detected in compressed data.
```

SHA-256 reproduzido em duas gerações:
`dd311420442b782024dd4dd694590973025a902b73dac73ee76eba93dde75f63`

## Compatibilidade

O manifesto declara somente `minimum: 14.368`. `verified` é omitido deliberadamente: não houve
runtime licenciado para comprovar 14.368 ou o estável 14.371. O bootstrap usa APIs isoladas, e os
testes de contrato passam, mas isso não equivale a compatibilidade verificada.

## Próximo plano

1. Instalar o ZIP numa cópia de mundo 0.5 em Foundry 14.368 e 14.371.
2. Executar migração, checklist, GM+jogador, reload e inspeção de payload.
3. Corrigir incompatibilidades observadas e repetir desde backup limpo.
4. Obter decisões explícitas para regras pendentes e só então ampliar conteúdo/engine.
5. A distribuição pela `main` usa manifesto e ZIP versionado; tag/release imutável permanece opcional.

## Texto sugerido para futura PR

**Título:** `feat: integrate versioned Studio content and authoritative 0.6 rules core`

**Resumo:** evolui a base 0.5 para a revisão 0.6 com migrações idempotentes, catálogo SemVer e
snapshots imutáveis, Studio conectado à ficha, wizard de nove etapas, acontecimento natural 1/20,
ações/inventário transacionais e pacote local auditado. Não adiciona classes/raças definitivas nem
promove lacunas de regra. Runtime Foundry 14.368/14.371 e multiusuário permanecem bloqueados.

**Validação:** `npm run ci` (87/87); `unzip -t`; roteiro manual pendente em
`docs/DEMO_CHECKLIST.md`.
