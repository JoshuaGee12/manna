const HEIGHT = 300;
const COLORS = ["#e9c46a", "#7fb597"];

// A fixed sequence, so the field looks the same every time.
const createSequence = () => {
  let value = 7;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
};

const createStalks = (count, width) => {
  const next = createSequence();

  return Array.from({ length: count }, (_, index) => {
    const x = (width * (index + 0.5)) / count + (next() - 0.5) * 14;
    const height = 130 + next() * 130;
    const lean = 14 + next() * 26;
    const color = COLORS[next() > 0.45 ? 0 : 1];
    const opacity = 0.55 + next() * 0.45;
    const bend = HEIGHT - height * 0.55;
    const tip = HEIGHT - height;
    const angle = (Math.atan2(lean * 1.3, height * 0.6) * 180) / Math.PI;

    // A point along the curved stem, from the ground (0) to the tip (1).
    const at = (t) => [
      (1 - t) ** 2 * x + 2 * (1 - t) * t * x + t * t * (x + lean),
      (1 - t) ** 2 * HEIGHT + 2 * (1 - t) * t * bend + t * t * tip,
    ];
    const grains = [{ point: at(1), turn: angle }];
    for (let row = 0; row < 6; row++) {
      const point = at(1 - row * 0.062);
      grains.push({ point, turn: angle - 30 }, { point, turn: angle + 30 });
    }

    return {
      stem: `M${x} ${HEIGHT}Q${x} ${bend} ${x + lean} ${tip}`,
      color,
      opacity,
      grains,
    };
  });
};

const FIELDS = {
  narrow: { width: 300, stalks: createStalks(9, 300) },
  wide: { width: 640, stalks: createStalks(26, 640) },
};

// Decoration only. "wide" fills its box; "narrow" keeps its shape.
function WheatField({ size, className }) {
  const { width, stalks } = FIELDS[size];

  return (
    <svg
      viewBox={`0 0 ${width} ${HEIGHT}`}
      preserveAspectRatio={size === "wide" ? "xMinYMax slice" : undefined}
      className={className}
      aria-hidden="true"
    >
      {stalks.map(({ stem, color, opacity, grains }) => (
        <g key={stem} opacity={opacity} fill={color}>
          <path d={stem} fill="none" stroke={color} strokeWidth="2" />
          {grains.map(({ point: [x, y], turn }, index) => (
            <ellipse
              key={index}
              cy="-8"
              rx="3.6"
              ry="8.5"
              transform={`translate(${x} ${y}) rotate(${turn})`}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

export default WheatField;
