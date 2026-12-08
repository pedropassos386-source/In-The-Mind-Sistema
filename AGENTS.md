# Continuidade do In The Mind

- Autoridade: aprovação explícita mais recente > Caderno 0.2 > decisão técnica documentada > playtest > exemplo.
- Nunca promover `playtest`, `pending` ou `example` a regra oficial. Não preencher lacunas numéricas com suposição.
- Domínio puro fica em `src/domain` e `src/engine`; adaptadores Foundry ficam em `src/foundry`.
- Conteúdo do Studio é declarativo, versionado e sem `eval`, `Function`, imports ou caminhos arbitrários.
- Antes de commit: `npm run check`. Para ZIP local: `npm run package`.
- Compatibilidade real no Foundry deve ser registrada separadamente de testes Node/DOM simulados.
- Não publicar, criar release nem mesclar sem autorização explícita.
