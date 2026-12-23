import { formatDate, formatPeso } from "../lib/format";
import Icon from "./Icon";
import Meter from "./Meter";

const isPaid = (loan) => loan.balance <= 0;

export function LoanStatus({ loan }) {
  if (isPaid(loan)) {
    return (
      <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-brand text-[13px] font-semibold text-white whitespace-nowrap">
        <Icon name="check" size={14} />
        Paid
      </span>
    );
  }
  return (
    <span className="inline-flex items-center h-7 px-3 rounded-full bg-expense-soft text-[13px] font-semibold text-expense-ink whitespace-nowrap">
      {loan.paid > 0 ? "Partly paid" : "Not paid yet"}
    </span>
  );
}

export function LoanProgress({ loan }) {
  const paid = isPaid(loan);
  // Rounded down, so it says 100% only when everything is paid.
  const percent = Math.floor((loan.paid / loan.amount) * 100);

  return (
    <div>
      <Meter label={`Paid by ${loan.borrower}`} percent={percent} />
      <div className="mt-1.5 flex flex-wrap justify-between gap-x-4 text-[13px] tabular-nums">
        <p className="text-ink-soft">
          {paid
            ? `Paid in full on ${formatDate(loan.payments.at(-1).payment_date)}`
            : `${formatPeso(loan.paid)} paid`}
        </p>
        {!paid && (
          <p className="font-semibold">{formatPeso(loan.balance)} left</p>
        )}
      </div>
    </div>
  );
}
