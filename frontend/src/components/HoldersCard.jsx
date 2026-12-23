import { formatPeso } from "../lib/format";
import Balance from "./Balance";
import CardHeader from "./CardHeader";

// Written in full, because the build leaves out colors it cannot find by name.
const COLORS = [
  "var(--color-share-1)",
  "var(--color-share-2)",
  "var(--color-share-3)",
  "var(--color-share-4)",
  "var(--color-share-5)",
];
// For the rest, and for records without an incharge.
const GRAY = "var(--color-line-strong)";

// Colors go by the order from the server, not by amount, so a person keeps the
// same color when the balances change.
const toHolders = (balances) => {
  const holders = balances.filter(({ records }) => records > 0);
  const named = holders.filter(({ id }) => id !== null);
  return holders
    .map((holder) => ({
      ...holder,
      name: holder.name ?? "Unassigned",
      color: COLORS[named.indexOf(holder)] ?? GRAY,
    }))
    .sort((a, b) => b.balance - a.balance);
};

// Who holds the money now, the largest amount first.
function HoldersCard({ balances }) {
  const holders = toHolders(balances);
  if (holders.length === 0) return null;
  // A balance below zero has no share of the bar.
  const shares = holders.filter(({ balance }) => balance > 0);

  return (
    <section className="card p-5 md:p-6">
      <CardHeader title="Cash held by incharges" to="/incharges" link="See all" />
      {/* The list below says the same in words. */}
      <div aria-hidden="true" className="flex gap-0.5 h-4 mb-5">
        {shares.map(({ id, name, balance, color }) => (
          <span
            key={id ?? "unassigned"}
            title={`${name}: ${formatPeso(balance)}`}
            className="min-w-1 rounded-sm first:rounded-l-lg last:rounded-r-lg"
            style={{ flex: `${balance} 1 0`, backgroundColor: color }}
          />
        ))}
      </div>
      {/* Wider screens put the amount under the name, so they stay together. */}
      <ul className="space-y-3.5 md:flex md:flex-wrap md:gap-x-12 md:gap-y-4 md:space-y-0">
        {holders.map(({ id, name, balance, color }) => (
          <li key={id ?? "unassigned"} className="flex items-center gap-3 md:items-start">
            <span
              className="size-3 shrink-0 rounded md:mt-1.5"
              style={{ backgroundColor: color }}
            />
            <div className="flex flex-1 min-w-0 justify-between gap-4 md:block">
              <p className="min-w-0 wrap-anywhere">{name}</p>
              <Balance balance={balance} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default HoldersCard;
