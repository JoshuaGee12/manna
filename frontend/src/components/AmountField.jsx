import { useState } from "react";
import Calculator from "./Calculator";
import Icon from "./Icon";
import { Field } from "./ui";

// An amount in pesos, with a calculator that can fill it in. onChange gets the
// new value. Anything else goes to the input.
function AmountField({ value, onChange, ...inputProps }) {
  const [calculating, setCalculating] = useState(false);

  return (
    <div className="relative">
      <Field label="Amount (₱)">
        <input
          type="number"
          step="0.01"
          placeholder="0.00"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
          className="input"
          style={{ paddingRight: "44px" }}
          {...inputProps}
        />
      </Field>
      <button
        type="button"
        onClick={() => setCalculating(true)}
        className="icon-btn absolute right-0.5 bottom-0.5"
        aria-label="Open calculator"
        title="Calculator"
      >
        <Icon name="calculator" />
      </button>
      <Calculator
        open={calculating}
        onClose={() => setCalculating(false)}
        amount={value}
        onUse={(answer) => {
          onChange(String(answer));
          setCalculating(false);
        }}
      />
    </div>
  );
}

export default AmountField;
