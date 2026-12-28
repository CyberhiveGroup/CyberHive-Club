
export function HoneycombBackground() {
  return (
    <div aria-hidden="true" className="hero-honeycomb pointer-events-none absolute inset-0">
      {Array.from({ length: 4 }, (_, row) => (
        <div key={row} className="hero-honeycomb-row">
          {Array.from({ length: 10 }, (_, tile) => (
            <span key={tile} className="hexagon hero-honeycomb-tile" />
          ))}
        </div>
      ))}
    </div>
  );
}
