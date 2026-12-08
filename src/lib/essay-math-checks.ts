export type EssayMathCheck = {
  blockId: string;
  status: "verified" | "contradiction" | "evaluated" | "unsupported";
  value?: string;
  reason?: "division_by_zero" | "unsupported_or_ambiguous_notation" | "invalid_expression";
};

type Rational = { n: bigint; d: bigint };
type Token = string;

class UnsupportedMathNotation extends Error {}
class DivisionByZero extends Error {}

function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) [x, y] = [y, x % y];
  return x || 1n;
}

function rational(n: bigint, d = 1n): Rational {
  if (d === 0n) throw new DivisionByZero();
  const sign = d < 0n ? -1n : 1n;
  const divisor = gcd(n, d);
  return { n: (n / divisor) * sign, d: (d / divisor) * sign };
}

function add(a: Rational, b: Rational): Rational {
  return rational(a.n * b.d + b.n * a.d, a.d * b.d);
}
function subtract(a: Rational, b: Rational): Rational {
  return rational(a.n * b.d - b.n * a.d, a.d * b.d);
}
function multiply(a: Rational, b: Rational): Rational {
  return rational(a.n * b.n, a.d * b.d);
}
function divide(a: Rational, b: Rational): Rational {
  if (b.n === 0n) throw new DivisionByZero();
  return rational(a.n * b.d, a.d * b.n);
}
function equal(a: Rational, b: Rational): boolean {
  return a.n === b.n && a.d === b.d;
}
function format(value: Rational): string {
  return value.d === 1n ? value.n.toString() : `${value.n}/${value.d}`;
}

function readLatexGroup(source: string, start: number): { value: string; next: number } {
  if (source[start] !== "{") throw new UnsupportedMathNotation();
  let depth = 0;
  for (let i = start; i < source.length; i += 1) {
    if (source[i] === "{") depth += 1;
    else if (source[i] === "}") {
      depth -= 1;
      if (depth === 0) return { value: source.slice(start + 1, i), next: i + 1 };
    }
  }
  throw new UnsupportedMathNotation();
}

function expandLatex(source: string, depth = 0): string {
  if (depth > 32 || source.length > 3000) throw new UnsupportedMathNotation();
  let output = "";
  for (let i = 0; i < source.length;) {
    const command = ["\\dfrac", "\\tfrac", "\\frac"].find((name) => source.startsWith(name, i));
    if (command) {
      let cursor = i + command.length;
      const numerator = readLatexGroup(source, cursor);
      const denominator = readLatexGroup(source, numerator.next);
      output += `(${expandLatex(numerator.value, depth + 1)})/(${expandLatex(denominator.value, depth + 1)})`;
      i = denominator.next;
      continue;
    }
    const replacements: Array<[string, string]> = [
      ["\\times", "*"], ["\\cdot", "*"], ["\\div", "/"],
      ["\\left", ""], ["\\right", ""],
      ["\\quad", ""], ["\\qquad", ""], ["\\,", ""], ["\\;", ""], ["\\!", ""],
    ];
    const replacement = replacements.find(([token]) => source.startsWith(token, i));
    if (replacement) {
      output += replacement[1];
      i += replacement[0].length;
      continue;
    }
    const char = source[i];
    output += char === "−" ? "-" : char === "×" || char === "·" ? "*" : char === "÷" ? "/" : char;
    i += 1;
  }
  return output.replace(/\s+/g, "");
}

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  for (let i = 0; i < source.length;) {
    const char = source[i];
    if (/\d/.test(char) || (char === "." && /\d/.test(source[i + 1] ?? ""))) {
      let end = i + 1;
      while (end < source.length && /\d/.test(source[end])) end += 1;
      if (source[end] === ".") {
        end += 1;
        while (end < source.length && /\d/.test(source[end])) end += 1;
      }
      const token = source.slice(i, end);
      if (token.replace(".", "").length > 100) throw new UnsupportedMathNotation();
      tokens.push(token);
      i = end;
      continue;
    }
    if ("+-*/()".includes(char)) {
      tokens.push(char);
      i += 1;
      continue;
    }
    throw new UnsupportedMathNotation();
  }
  if (!tokens.length || tokens.length > 512) throw new UnsupportedMathNotation();

  const withImplicitMultiplication: Token[] = [];
  for (const token of tokens) {
    const previous = withImplicitMultiplication.at(-1);
    if (previous && (/^\d/.test(previous) || previous === ")") && (/^\d/.test(token) || token === "(")) {
      withImplicitMultiplication.push("*");
    }
    withImplicitMultiplication.push(token);
  }
  return withImplicitMultiplication;
}

function parseExpression(tokens: Token[]): Rational {
  let position = 0;
  let depth = 0;

  function primary(): Rational {
    depth += 1;
    if (depth > 64) throw new UnsupportedMathNotation();
    const token = tokens[position++];
    let value: Rational;
    if (token === "(") {
      value = expression();
      if (tokens[position++] !== ")") throw new UnsupportedMathNotation();
    } else if (token && /^\d/.test(token)) {
      const [whole, fractional = ""] = token.split(".");
      const denominator = 10n ** BigInt(fractional.length);
      value = rational(BigInt(whole + fractional), denominator);
    } else {
      throw new UnsupportedMathNotation();
    }
    depth -= 1;
    return value;
  }

  function unary(): Rational {
    if (tokens[position] === "+") {
      position += 1;
      return unary();
    }
    if (tokens[position] === "-") {
      position += 1;
      const value = unary();
      return rational(-value.n, value.d);
    }
    return primary();
  }

  function term(): Rational {
    let value = unary();
    while (tokens[position] === "*" || tokens[position] === "/") {
      const operator = tokens[position++];
      const right = unary();
      value = operator === "*" ? multiply(value, right) : divide(value, right);
    }
    return value;
  }

  function expression(): Rational {
    let value = term();
    while (tokens[position] === "+" || tokens[position] === "-") {
      const operator = tokens[position++];
      const right = term();
      value = operator === "+" ? add(value, right) : subtract(value, right);
    }
    return value;
  }

  const result = expression();
  if (position !== tokens.length) throw new UnsupportedMathNotation();
  return result;
}

function evaluateExpression(source: string): Rational {
  return parseExpression(tokenize(source));
}

export function checkLatexMathBlock(blockId: string, latex: string): EssayMathCheck {
  try {
    const normalized = expandLatex(latex);
    if (normalized.length > 3000) throw new UnsupportedMathNotation();
    const sides = normalized.split("=");
    if (sides.length > 1) {
      if (sides.some((side) => !side.length)) throw new UnsupportedMathNotation();
      const values = sides.map(evaluateExpression);
      const verified = values.every((value) => equal(value, values[0]));
      return {
        blockId,
        status: verified ? "verified" : "contradiction",
        value: values.map(format).join(" = "),
        ...(verified ? {} : { reason: "invalid_expression" as const }),
      };
    }
    return { blockId, status: "evaluated", value: format(evaluateExpression(normalized)) };
  } catch (error) {
    if (error instanceof DivisionByZero) {
      return { blockId, status: "contradiction", reason: "division_by_zero" };
    }
    return {
      blockId,
      status: "unsupported",
      reason: "unsupported_or_ambiguous_notation",
    };
  }
}

export function runDeterministicEssayMathChecks(
  response: { content: Array<{ id: string; type: "text"; text: string } | { id: string; type: "math"; latex: string; display: "block" | "inline" }> } | { text: string },
): EssayMathCheck[] {
  if (!("content" in response)) return [];
  const checks: EssayMathCheck[] = [];
  for (const block of response.content) {
    if (block.type === "math") checks.push(checkLatexMathBlock(block.id, block.latex));
  }
  return checks;
}
