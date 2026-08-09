/**
 * Franja marquesina roja. Es el ancla de marca: se ve idéntica en ambos
 * temas porque usa --red-solid y --red-ink, que mantienen el rojo en A y B.
 */
export function Marquee({ items }: { items: string[] }) {
  const row = (ariaHidden: boolean) => (
    <div
      aria-hidden={ariaHidden}
      className="flex shrink-0 items-center"
    >
      {items.map((item, i) => (
        <span
          key={i}
          className="type-data flex items-center whitespace-nowrap px-6 py-3 text-red-ink"
        >
          <span aria-hidden className="mr-12 text-[8px]">
            ◆
          </span>
          {item}
        </span>
      ))}
    </div>
  );

  return (
    <div className="overflow-hidden bg-red-solid">
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
