import { Link } from "react-router-dom";

function CardHeader({ title, to, link }) {
  return (
    <div className="flex items-baseline justify-between gap-4 mb-4">
      <h2 className="font-semibold">{title}</h2>
      <Link
        to={to}
        className="shrink-0 text-sm font-semibold text-brand-ink hover:underline"
      >
        {link}
      </Link>
    </div>
  );
}

export default CardHeader;
