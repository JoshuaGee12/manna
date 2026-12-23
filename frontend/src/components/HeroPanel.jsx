import WheatField from "./WheatField";

// The green panel at the top of a page. note is one short line under the value.
// verse fills the empty middle on wide screens.
function HeroPanel({ title, value, note, stats, verse, className = "" }) {
  return (
    <section
      className={`relative overflow-hidden rounded-[18px] bg-deep text-white px-6 py-6 sm:px-8 sm:py-7 min-h-56 flex flex-col ${className}`}
    >
      <WheatField
        size="narrow"
        className="wheat-fade absolute -bottom-3 -right-24 h-[88%] sm:-right-3 sm:h-[112%]"
      />
      <div className="relative flex flex-1">
        <div
          className={`flex flex-1 min-w-0 flex-col ${verse ? "xl:flex-none" : ""}`}
        >
          <div>
            <h2 className="text-deep-soft">{title}</h2>
            <p className="mt-2 mb-2.5 text-4xl sm:text-5xl xl:text-6xl/none font-semibold tracking-tight tabular-nums">
              {value}
            </p>
            {note !== undefined && (
              <p className="font-semibold text-gold min-h-6">{note}</p>
            )}
          </div>
          <dl className="mt-auto pt-7 flex flex-wrap gap-x-10 gap-y-3.5">
            {stats.map(({ label, value: stat }) => (
              <div key={label}>
                <dt className="text-[13px] text-deep-soft">{label}</dt>
                <dd className="text-xl font-semibold tabular-nums">{stat}</dd>
              </div>
            ))}
          </dl>
        </div>
        {verse && (
          <figure className="hidden xl:block flex-1 min-w-0 max-w-88 self-center ml-12 mr-56 border-l-2 border-gold pl-6">
            <blockquote className="font-serif text-xl/normal italic">
              “{verse.text}”
            </blockquote>
            <figcaption className="mt-2.5 text-sm font-semibold text-gold">
              {verse.source}
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}

export default HeroPanel;
