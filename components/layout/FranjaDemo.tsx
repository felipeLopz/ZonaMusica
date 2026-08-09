import { ES_DEMO, NOMBRE } from "@/lib/config";

/**
 * La franja que aclara que esto es una demo no oficial.
 *
 * Va fija arriba de todo, por encima del header, y es lo primero que se lee
 * al entrar. No es decorativa: el comercio no autorizó este sitio, así que
 * cualquiera que lo abra tiene que entender en el primer segundo que no está
 * en la web oficial de Zona Música.
 *
 * Se apaga entera con ES_DEMO en lib/config.ts. El alto lo publica como
 * variable CSS el layout, no este componente: el header sticky y el modal se
 * corren con esa variable, así que tiene que existir aunque la franja no se
 * renderice (vale 0px en ese caso).
 *
 * Sin "use client": es texto estático, no tiene estado ni eventos.
 */
export function FranjaDemo() {
  if (!ES_DEMO) return null;

  return (
    <div
      // role="note" y no un banner/alert: es una aclaración permanente sobre
      // la naturaleza del sitio, no una alerta que haya que atender ni algo
      // que se pueda descartar.
      role="note"
      className="franja-demo fixed inset-x-0 top-0 z-[85] flex items-center justify-center bg-red-solid px-4 text-center"
    >
      <p className="type-data truncate text-red-ink">
        <span className="font-bold">Demo</span>
        <span aria-hidden="true"> · </span>
        <span className="hidden sm:inline">
          Sitio de demostración, no oficial de {NOMBRE}
        </span>
        {/* En pantallas angostas no entra la frase completa en una línea de
            32px sin achicar la tipografía por debajo de lo legible. */}
        <span className="sm:hidden">No oficial de {NOMBRE}</span>
      </p>
    </div>
  );
}
