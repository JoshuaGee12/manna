import { today } from "./period";

const STORAGE_KEY = "last-transaction";

// What the last new transaction used. Its date only counts on the day it was
// saved, so an old date is never filled in by surprise.
export const readLastChoices = () => {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    saved = null;
  }

  return {
    transaction_date: saved?.savedOn === today() ? saved.date : today(),
    payment_method: saved?.paymentMethod || "Cash",
    incharge_id: saved?.inchargeId || "",
  };
};

export const saveLastChoices = (transaction) => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        savedOn: today(),
        date: transaction.transaction_date,
        paymentMethod: transaction.payment_method,
        inchargeId: transaction.incharge_id,
      }),
    );
  } catch {
    // The browser blocks storage. The form then starts with the usual choices.
  }
};

// The next person to sign in on this device starts fresh.
export const forgetLastChoices = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing was stored.
  }
};
