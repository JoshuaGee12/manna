import { formatPeso } from "../lib/format";

// Red when more went out than came in.
function Balance({ balance }) {
  return (
    <p
      className={`font-semibold tabular-nums whitespace-nowrap ${
        balance < 0 ? "text-danger-ink" : ""
      }`}
    >
      {formatPeso(balance)}
    </p>
  );
}

export default Balance;
