// A bar that fills up. percent may go past 100.
function Meter({ label, percent, over = false }) {
  const filled = Math.min(percent, 100);

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={filled}
      aria-valuetext={`${percent}%`}
      className="h-2 rounded-full bg-track overflow-hidden"
    >
      <div
        className={`h-full rounded-full ${over ? "bg-danger" : "bg-income"}`}
        style={{ width: `${filled}%` }}
      />
    </div>
  );
}

export default Meter;
