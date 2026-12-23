// "Ana Maria Cruz" -> "AC", "ana@example.com" -> "A".
const initials = (name) => {
  const words = name.split("@")[0].trim().split(/\s+/);
  const letters = words.length > 1 ? [words[0], words.at(-1)] : words;
  return letters.map((word) => word[0] || "").join("").toUpperCase();
};

function Avatar({ name }) {
  return (
    <span
      aria-hidden="true"
      className="grid place-items-center size-10 shrink-0 rounded-full bg-brand-soft text-sm font-semibold text-brand-ink"
    >
      {initials(name)}
    </span>
  );
}

export default Avatar;
