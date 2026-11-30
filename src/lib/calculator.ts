// Recognize arithmetic questions while leaving open-ended questions to the model.
export function calculateAnswer(message: string): string | null {
  const expression = message
    .trim()
    .replace(/^(?:hisobla(?:ng)?\s*:?\s*|what is\s+)/iu, "")
    .replace(/\s*(?:nechaga teng|necha bo‘ladi|necha bo'ladi|necha)?\s*[?=]?$/iu, "")
    .trim();
  if (
    !expression ||
    expression.length > 140 ||
    !/^[\d\s()+*/.,−×÷-]+$/u.test(expression) ||
    !/[+*/−×÷-]/u.test(expression) ||
    !/\d/u.test(expression)
  ) return null;

  const normalized = expression.replaceAll("−", "-").replaceAll("×", "*")
    .replaceAll("÷", "/").replaceAll(",", ".");
  const tokens = normalized.match(/\d+(?:\.\d+)?|[^\s]/gu) ?? [];
  let position = 0;
  let zeroDivision = false;

  function factor(): number {
    const token = tokens[position++];
    if (token === "+" || token === "-") return token === "-" ? -factor() : factor();
    if (token === "(") {
      const value = sum();
      return tokens[position++] === ")" ? value : NaN;
    }
    return token && /^\d+(?:\.\d+)?$/u.test(token) ? Number(token) : NaN;
  }

  function product(): number {
    let value = factor();
    while (tokens[position] === "*" || tokens[position] === "/") {
      const operator = tokens[position++];
      const next = factor();
      if (operator === "/" && next === 0) {
        zeroDivision = true;
      } else {
        value = operator === "*" ? value * next : value / next;
      }
    }
    return value;
  }

  function sum(): number {
    let value = product();
    while (tokens[position] === "+" || tokens[position] === "-") {
      const operator = tokens[position++];
      const next = product();
      value = operator === "+" ? value + next : value - next;
    }
    return value;
  }

  const value = sum();
  if (position !== tokens.length || Number.isNaN(value)) return null;
  if (zeroDivision) return "Nolga bo‘lish mumkin emas.";
  if (!Number.isFinite(value)) return "Natija kalkulyator hisoblay oladigan chegaradan tashqarida.";
  const formatted = new Intl.NumberFormat("uz-Latn", { maximumSignificantDigits: 12 })
    .format(Object.is(value, -0) ? 0 : value);
  return `Hisob natijasi: **${formatted}**`;
}
