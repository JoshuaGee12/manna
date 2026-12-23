import { useState } from "react";
import {
  calculate,
  formatTyped,
  press,
  startWith,
} from "../lib/calculator";
import { formatPeso } from "../lib/format";
import { Modal } from "./ui";

const KEYS = [
  { key: "C", label: "Clear" },
  { key: "⌫", label: "Delete last" },
  { key: "÷", label: "Divide" },
  { key: "×", label: "Times" },
  { key: "7" },
  { key: "8" },
  { key: "9" },
  { key: "−", label: "Minus" },
  { key: "4" },
  { key: "5" },
  { key: "6" },
  { key: "+", label: "Plus" },
  { key: "1" },
  { key: "2" },
  { key: "3" },
  { key: "=", label: "Equals" },
  { key: "0" },
  { key: "00" },
  { key: ".", label: "Point" },
];

// Keys on a real keyboard that are written differently here.
const KEYBOARD = {
  "*": "×",
  "/": "÷",
  "-": "−",
  ",": ".",
  Enter: "=",
  Backspace: "⌫",
  Delete: "C",
};

const keyColor = (key) => {
  if (key === "=") return "row-span-2 bg-brand text-white hover:bg-brand-dark";
  if (/[\d.]/.test(key)) return "bg-subtle hover:bg-track";
  return "bg-brand-soft text-brand-ink hover:bg-track";
};

function CopyButton({ answer }) {
  const [copied, setCopied] = useState(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(String(answer));
      setCopied(answer);
    } catch (error) {
      // The browser does not allow it. The answer is still on the screen.
      console.error(error);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      disabled={answer === null}
      className="btn btn-secondary w-full h-12 mt-4"
    >
      {answer !== null && copied === answer ? "Copied" : "Copy answer"}
    </button>
  );
}

// The dialog starts on the part with this mark, so a real keyboard works right
// away. React's own autoFocus runs before the dialog is open.
const startHere = (element) => element?.setAttribute("autofocus", "");

function Keypad({ amount, onUse }) {
  const [state, setState] = useState(() => startWith(amount));
  const answer = calculate(state.text);
  const isImpossible = answer === null && state.text !== "";

  const handleKeyDown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = KEYBOARD[e.key] ?? e.key;
    if (!KEYS.some((item) => item.key === key)) return;
    e.preventDefault();
    setState((current) => press(current, key));
  };

  return (
    <div
      ref={startHere}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="outline-none"
    >
      <div className="mb-4 rounded-xl border border-line px-4 py-3 text-right tabular-nums">
        <p className="min-h-6 text-ink-soft wrap-anywhere">
          {formatTyped(state.text)}
        </p>
        <p
          role="status"
          className={`font-semibold wrap-anywhere ${isImpossible ? "text-lg/9 text-danger-ink" : "text-3xl"}`}
        >
          {isImpossible ? "Can’t work this out" : formatPeso(answer ?? 0)}
        </p>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {KEYS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-label={label}
            onClick={() => setState((current) => press(current, key))}
            className={`min-h-13 rounded-xl text-xl font-semibold touch-manipulation select-none transition-colors ${keyColor(key)}`}
          >
            {key}
          </button>
        ))}
      </div>

      {onUse ? (
        <button
          type="button"
          onClick={() => onUse(answer)}
          disabled={!(answer > 0)}
          className="btn btn-primary w-full h-12 mt-4"
        >
          {answer > 0 ? `Use ${formatPeso(answer)}` : "Use this amount"}
        </button>
      ) : (
        <CopyButton answer={answer} />
      )}
    </div>
  );
}

// With onUse, the answer can be sent to an amount box. amount is where to start.
function Calculator({ open, onClose, amount, onUse }) {
  return (
    <Modal open={open} title="Calculator" onClose={onClose} width="340px">
      {open && <Keypad amount={amount} onUse={onUse} />}
    </Modal>
  );
}

export default Calculator;
