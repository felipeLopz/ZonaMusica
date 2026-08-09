import Link from "next/link";
import { NOMBRE } from "@/lib/config";

/** Disco visto de frente: anillo rojo con punto rojo al centro. */
export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link
      href="/"
      className={`flex items-center gap-2.5 ${inverted ? "text-inv-ink" : "text-ink"}`}
    >
      <span
        aria-hidden="true"
        className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-red"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-red" />
      </span>
      <span className="font-display text-[17px] leading-none tracking-tight">
        {NOMBRE}
      </span>
    </Link>
  );
}
