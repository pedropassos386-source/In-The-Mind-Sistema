export const SYSTEM_ID = "in-the-mind";

export const ATTRIBUTES = Object.freeze([
  { id: "for", label: "FOR", name: "Força", hasProficiency: true },
  { id: "des", label: "DES", name: "Destreza", hasProficiency: true },
  { id: "con", label: "CON", name: "Constituição", hasProficiency: true },
  { id: "int", label: "INT", name: "Inteligência", hasProficiency: true },
  { id: "sab", label: "SAB", name: "Sabedoria", hasProficiency: true },
  { id: "car", label: "CAR", name: "Carisma", hasProficiency: true },
  { id: "san", label: "SAN", name: "Sanidade", hasProficiency: true },
  { id: "hon", label: "HON", name: "Honra", hasProficiency: false }
]);

const skills = {
  for: [
    ["levantamento", "Levantamento", 10, "common"],
    ["empurrar", "Empurrar", 12, "common"],
    ["arrombamento", "Arrombamento", 12, "common"],
    ["atletismo", "Atletismo", 14, "common"],
    ["agarrar", "Agarrar", 16, "technique"],
    ["derrubar", "Derrubar", 16, "technique"],
    ["imobilizar", "Imobilizar", 18, "technique"],
    ["destruicao", "Destruição", 20, "technique"]
  ],
  des: [
    ["equilibrio", "Equilíbrio", 10, "common"],
    ["precisao-manual", "Precisão Manual", 10, "technique"],
    ["furtividade", "Furtividade", 12, "common"],
    ["reflexos", "Reflexos", 12, "common"],
    ["acrobacia", "Acrobacia", 14, "common"],
    ["prestidigitacao", "Prestidigitação", 14, "technique"],
    ["arrombamento-tecnico", "Arrombamento Técnico", 16, "technique"],
    ["desarmamento", "Desarmamento", 16, "technique"],
    ["evasao", "Evasão", 18, "technique"],
    ["contorcionismo", "Contorcionismo", 20, "technique"]
  ],
  con: [
    ["condicionamento-fisico", "Condicionamento Físico", 10, "common"],
    ["controle-respiratorio", "Controle Respiratório", 10, "common"],
    ["tolerancia-climatica", "Tolerância Climática", 12, "common"],
    ["tolerancia-dor", "Tolerância à Dor", 12, "common"],
    ["recuperacao-fisica", "Recuperação Física", 14, "technique"],
    ["vigor", "Vigor", 16, "technique"],
    ["sobrevivencia-extrema", "Sobrevivência Extrema", 18, "technique"],
    ["perseveranca-corporal", "Perseverança Corporal", 20, "technique"]
  ],
  int: [
    ["memoria", "Memória", 10, "common"],
    ["raciocinio-logico", "Raciocínio Lógico", 10, "common"],
    ["historia", "História", 12, "common"],
    ["natureza", "Natureza", 12, "common"],
    ["religiao", "Religião", 12, "common"],
    ["investigacao", "Investigação", 14, "common"],
    ["arcanismo", "Arcanismo", 14, "technique"],
    ["linguistica", "Linguística", 16, "technique"],
    ["estrategia", "Estratégia", 18, "technique"],
    ["ocultismo", "Ocultismo", 18, "technique"],
    ["erudicao", "Erudição", 20, "technique"]
  ],
  sab: [
    ["percepcao", "Percepção", 10, "common"],
    ["intuicao", "Intuição", 10, "common"],
    ["sobrevivencia", "Sobrevivência", 12, "common"],
    ["orientacao", "Orientação", 12, "common"],
    ["adestramento", "Adestramento", 14, "technique"],
    ["rastreamento", "Rastreamento", 14, "technique"],
    ["discernimento", "Discernimento", 16, "technique"],
    ["vigilancia", "Vigilância", 16, "technique"],
    ["pressentimento", "Pressentimento", 18, "technique"],
    ["percepcao-agucada", "Percepção Aguçada", 20, "technique"]
  ],
  car: [
    ["persuasao", "Persuasão", 10, "common"],
    ["enganacao", "Enganação", 10, "common"],
    ["intimidacao", "Intimidação", 10, "common"],
    ["atuacao", "Atuação", 12, "common"],
    ["negociacao", "Negociação", 12, "common"],
    ["charme", "Charme", 12, "common"],
    ["diplomacia", "Diplomacia", 14, "technique"],
    ["etiqueta", "Etiqueta", 14, "technique"],
    ["lideranca", "Liderança", 16, "technique"],
    ["manipulacao", "Manipulação", 16, "technique"],
    ["oratoria", "Oratória", 18, "technique"],
    ["inspiracao", "Inspiração", 18, "technique"],
    ["presenca-dominante", "Presença Dominante", 20, "technique"]
  ],
  san: [
    ["autocontrole", "Autocontrole", 10, "common"],
    ["concentracao-mental", "Concentração Mental", 10, "common"],
    ["coragem", "Coragem", 12, "common"],
    ["regulacao-emocional", "Regulação Emocional", 12, "common"],
    ["meditacao", "Meditação", 14, "technique"],
    ["resiliencia", "Resiliência", 14, "technique"],
    ["compartimentalizacao", "Compartimentalização", 16, "technique"],
    ["ancoragem-mental", "Ancoragem Mental", 16, "technique"],
    ["lucidez", "Lucidez", 18, "technique"],
    ["fortaleza-mental", "Fortaleza Mental", 20, "technique"]
  ]
};

export const SKILLS = Object.freeze(
  Object.entries(skills).flatMap(([attribute, entries]) =>
    entries.map(([id, name, requirement, category]) =>
      Object.freeze({ id, name, attribute, requirement, category })
    )
  )
);

export const TRAINING_RANKS = Object.freeze([
  { bonus: 0, name: "Não treinado", stepCost: 0, accumulatedCost: 0 },
  { bonus: 1, name: "Novato", stepCost: 1, accumulatedCost: 1 },
  { bonus: 2, name: "Aprendiz", stepCost: 2, accumulatedCost: 3 },
  { bonus: 3, name: "Especialista", stepCost: 3, accumulatedCost: 6 },
  { bonus: 4, name: "Mestre", stepCost: 4, accumulatedCost: 10 },
  { bonus: 5, name: "Grão-Mestre", stepCost: 5, accumulatedCost: 15 }
]);

export function createInitialSkills() {
  return Object.fromEntries(SKILLS.map(({ id }) => [id, { bt: 0, ptSpent: 0 }]));
}
