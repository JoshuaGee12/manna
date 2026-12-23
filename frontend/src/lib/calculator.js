// text is what was typed, such as "500+200×3". done is true when it is a
// finished answer, so the next number starts over.
// The operator is "−". A plain "-" only marks an answer below zero.
const OPERATORS = ["+", "−", "×", "÷"];
const MAX_DIGITS = 12;
const TOO_BIG = 1e15;

export const EMPTY = { text: "", done: false };

export const startWith = (amount) =>
  Number(amount) ? { text: String(Number(amount)), done: true } : EMPTY;

const split = (text) => text.split(/([+−×÷])/).filter(Boolean);

// The answer in whole centavos. Null when there is nothing to work out, or it
// cannot be done.
export const calculate = (text) => {
  const parts = split(text);
  if (OPERATORS.includes(parts.at(-1))) parts.pop();
  if (parts.length === 0) return null;

  // × and ÷ come before + and −.
  const terms = [Number(parts[0])];
  for (let i = 1; i < parts.length; i += 2) {
    const number = Number(parts[i + 1]);
    if (parts[i] === "×") terms.push(terms.pop() * number);
    else if (parts[i] === "÷") terms.push(terms.pop() / number);
    else terms.push(parts[i] === "−" ? -number : number);
  }
  const total = terms.reduce((sum, term) => sum + term, 0);
  if (!(Math.abs(total) < TOO_BIG)) return null;
  // The tiny extra keeps 1.005 from rounding down. "+ 0" turns -0 into 0.
  const centavos = Math.round(Math.abs(total) * 100 + 1e-6);
  return (Math.sign(total) * centavos) / 100 + 0;
};

const addDigits = (text, digits) => {
  const last = split(text).at(-1) ?? "";
  const number = OPERATORS.includes(last) ? "" : last;
  const before = text.slice(0, text.length - number.length);
  const next = (number + digits).replace(/^0+(?=\d)/, "");
  const [, decimals = ""] = next.split(".");
  if (next.replace(/\D/g, "").length > MAX_DIGITS || decimals.length > 2) {
    return text;
  }
  return before + next;
};

const addPoint = (text) => {
  const last = split(text).at(-1) ?? "";
  if (last === "" || OPERATORS.includes(last)) return `${text}0.`;
  return last.includes(".") ? text : `${text}.`;
};

// What the calculator holds after a key is pressed.
export const press = ({ text, done }, key) => {
  if (key === "C") return EMPTY;
  if (key === "⌫") return done ? EMPTY : { text: text.slice(0, -1), done };
  if (key === "=") {
    const answer = calculate(text);
    return answer === null ? { text, done } : { text: String(answer), done: true };
  }
  if (OPERATORS.includes(key)) {
    if (text === "") return EMPTY;
    const ended = OPERATORS.includes(text.at(-1)) ? text.slice(0, -1) : text;
    return { text: ended + key, done: false };
  }
  const current = done ? "" : text;
  return {
    text: key === "." ? addPoint(current) : addDigits(current, key),
    done: false,
  };
};

// "1500+200" -> "1,500 + 200"
export const formatTyped = (text) =>
  split(text)
    .map((part) => {
      if (OPERATORS.includes(part)) return ` ${part} `;
      const [whole, ...decimals] = part.split(".");
      return [whole.replace(/\B(?=(\d{3})+$)/g, ","), ...decimals].join(".");
    })
    .join("");
