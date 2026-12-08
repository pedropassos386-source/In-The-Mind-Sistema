const TOKEN = /\s*(?:(\d+(?:\.\d+)?)|([A-Za-z][A-Za-z0-9_.]*)|([()+\-*/,]))/gy;
const FUNCTIONS = Object.freeze({ min: Math.min, max: Math.max, floor: Math.floor, ceil: Math.ceil });

function tokenize(source) {
  if (typeof source !== "string" || source.length > 200) throw new TypeError("Fórmula inválida ou muito longa.");
  const tokens = [];
  let offset = 0;
  while (offset < source.length) {
    TOKEN.lastIndex = offset;
    const match = TOKEN.exec(source);
    if (!match || match.index !== offset) throw new SyntaxError(`Token inválido na posição ${offset}.`);
    tokens.push(match[1] ? { type: "number", value: Number(match[1]) } : match[2] ? { type: "identifier", value: match[2] } : { type: match[3], value: match[3] });
    offset = TOKEN.lastIndex;
  }
  return tokens;
}

export function evaluateFormula(source, references = {}) {
  const tokens = tokenize(source);
  let cursor = 0;
  const peek = () => tokens[cursor];
  const take = () => tokens[cursor++];
  function primary() {
    const token = take();
    if (!token) throw new SyntaxError("Fórmula incompleta.");
    if (token.type === "number") return token.value;
    if (token.type === "-") return -primary();
    if (token.type === "+") return primary();
    if (token.type === "(") {
      const value = expression();
      if (take()?.type !== ")") throw new SyntaxError("Parêntese não fechado.");
      return value;
    }
    if (token.type === "identifier") {
      if (peek()?.type === "(") {
        take();
        const args = [];
        if (peek()?.type !== ")") {
          do { args.push(expression()); } while (peek()?.type === "," && take());
        }
        if (take()?.type !== ")") throw new SyntaxError("Chamada de função inválida.");
        const fn = FUNCTIONS[token.value];
        if (!fn) throw new RangeError(`Função não permitida: ${token.value}`);
        return fn(...args);
      }
      if (!Object.hasOwn(references, token.value)) throw new RangeError(`Referência não permitida: ${token.value}`);
      const value = Number(references[token.value]);
      if (!Number.isFinite(value)) throw new TypeError(`Referência não numérica: ${token.value}`);
      return value;
    }
    throw new SyntaxError(`Token inesperado: ${token.value}`);
  }
  function product() {
    let value = primary();
    while (["*", "/"].includes(peek()?.type)) {
      const operator = take().type;
      const right = primary();
      if (operator === "/" && right === 0) throw new RangeError("Divisão por zero.");
      value = operator === "*" ? value * right : value / right;
    }
    return value;
  }
  function expression() {
    let value = product();
    while (["+", "-"].includes(peek()?.type)) {
      const operator = take().type;
      const right = product();
      value = operator === "+" ? value + right : value - right;
    }
    return value;
  }
  const value = expression();
  if (cursor !== tokens.length) throw new SyntaxError(`Token inesperado: ${peek().value}`);
  if (!Number.isFinite(value)) throw new RangeError("Resultado não finito.");
  return value;
}

export function validateFormula(source, references = {}) {
  try { return { valid: true, value: evaluateFormula(source, references), error: null }; }
  catch (error) { return { valid: false, value: null, error: error.message }; }
}
