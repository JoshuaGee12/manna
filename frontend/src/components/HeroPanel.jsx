import WheatField from "./WheatField";

// The green panel at the top of a page. note is one short line under the value.
function HeroPanel({ title, value, note, stats, className = "" }) {
  return (
    <section
      className={`relative overflow-hidden rounded-[18px] bg-deep text-white px-6 py-6 sm:px-8 sm:py-7 min-h-56 flex flex-col ${className}`}
    >
      <WheatField
        size="narrow"
        className="wheat-fade absolute -bottom-3 -right-24 h-[88%] sm:-right-3 sm:h-[112%]"
      />
      <div className="relative">
        <h2 className="text-deep-soft">{title}</h2>
        <p className="mt-2 mb-2.5 text-4xl sm:text-5xl xl:text-6xl/none font-semibold tracking-tight tabular-nums">
          {value}
        </p>
        {note !== undefined && (
          <p className="font-semibold text-gold min-h-6">{note}</p>
        )}
      </div>
      <dl className="relative mt-auto pt-7 flex flex-wrap gap-x-10 gap-y-3.5">
        {stats.map(({ label, value: stat }) => (
          <div key={label}>
            <dt className="text-[13px] text-deep-soft">{label}</dt>
            <dd className="text-xl font-semibold tabular-nums">{stat}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default HeroPanel;
