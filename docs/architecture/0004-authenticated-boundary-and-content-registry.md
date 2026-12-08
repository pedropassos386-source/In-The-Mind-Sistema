# ADR 0004 — fronteira autenticada e registro versionado de conteúdo

Status: aceito para revisão 0.6; runtime Foundry bloqueado • 08/12/2026.

## Contexto

O socket nativo expõe mensagens entre clientes, mas o handler do sistema não recebe uma identidade
de remetente confiável para autorizar mutações. Ao mesmo tempo, rascunhos de Studio precisavam ser
conectados à ficha sem permitir que uma edição retroativa alterasse personagens existentes.

## Decisão

1. Comandos sensíveis executam apenas no cliente GM ativo e revalidam Actor, versão esperada,
   permissões, custo e pré-requisitos. Não há endpoint de socket mutável nesta revisão.
2. O guard de `preUpdateActor` bloqueia edição comum de progressão, derivados críticos, carteiras,
   ledger e referências de conteúdo. Ele reduz erros acidentais, mas não é descrito como servidor.
3. Definições usam identidade estável e revisão SemVer. Publicação cria snapshot imutável como Item;
   dependências são validadas e ciclos rejeitados. Atribuições fixam id e versão.
4. Compras e execuções referenciam o namespace da versão publicada. Uma alteração exige nova
   publicação e migração/atribuição explícita; nunca reescrita silenciosa.
5. Operações multi-Actor validam antes de aplicar e compensam alterações já feitas se uma etapa
   posterior falhar. Idempotency keys impedem repetição acidental.
6. Conteúdo demonstrativo fica desativado por padrão. Classe e raça têm apenas contratos/editor de
   infraestrutura até homologação normativa.

## Consequências

- Jogadores não iniciam progressão remota nesta revisão; um fluxo GM mediado pode ser adicionado
  somente com canal que forneça identidade autenticada ou protocolo explicitamente aprovado.
- Não há promessa de segurança contra cliente hostil no modelo peer/client do Foundry.
- Snapshots favorecem reprodutibilidade e rollback, ao custo de exigir gestão explícita de versões.
- Atomicidade geral entre Documents não existe; a compensação precisa ser verificada no runtime.
- URLs de atualização ficam ausentes até existir artefato 0.6 publicado e imutável.
