"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { CATEGORIA_ICONOS } from "@/components/ui/Icons";
import { DataLabel } from "@/components/ui/DataLabel";
import { Button } from "@/components/ui/Button";
import { IconWhatsApp } from "@/components/ui/Icons";
import { TildeEnviado } from "@/components/consulta/TildeEnviado";
import { useConsulta } from "@/components/consulta/ConsultaProvider";
import { useAviso } from "@/components/ui/AvisoProvider";
import { tieneFotoReal } from "@/lib/producto";
import { DIRECCION, HACE_ENVIOS } from "@/lib/config";
import { franjasDeConsulta, FRANJA_CUALQUIERA } from "@/lib/consulta/horarios";
import {
  construirMensaje,
  type Entrega,
  type ResultadoMensaje,
} from "@/lib/consulta/mensaje";

/**
 * La consulta a pantalla completa.
 *
 * Antes esto vivía dentro del panel lateral, y ahí competía por espacio con
 * la lista de productos: en mobile había que scrollear un panel de 88vh para
 * ver el formulario entero. Acá el panel queda para revisar la lista y esta
 * página para completar los datos, que son dos momentos distintos.
 *
 * El orden es el de la decisión: primero qué estoy pidiendo, después cómo lo
 * recibo, y recién al final quién soy.
 */

type Errores = { nombre?: string; telefono?: string; direccion?: string };

const ERROR_NOMBRE = "Escribí tu nombre y apellido, así saben con quién hablan.";
const ERROR_TELEFONO = "Dejá un teléfono para que puedan contestarte.";
const ERROR_DIRECCION = "Escribí la dirección para el envío.";

const CAMPO =
  "h-12 w-full border bg-surface px-4 text-[14px] text-ink placeholder:text-muted";

export function PaginaConsulta() {
  const { lineas, vaciar, hidratado } = useConsulta();
  const { mostrar: mostrarAviso } = useAviso();

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [entrega, setEntrega] = useState<Entrega>("retiro");
  const [direccion, setDireccion] = useState("");
  const [franjaId, setFranjaId] = useState(FRANJA_CUALQUIERA.id);
  const [errores, setErrores] = useState<Errores>({});
  const [resultado, setResultado] = useState<ResultadoMensaje | null>(null);
  const [bloqueado, setBloqueado] = useState(false);

  const nombreRef = useRef<HTMLInputElement>(null);
  const telefonoRef = useRef<HTMLInputElement>(null);
  const direccionRef = useRef<HTMLInputElement>(null);

  const franjas = useMemo(() => franjasDeConsulta(), []);
  const pideDireccion = HACE_ENVIOS && entrega === "envio";

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    const nuevos: Errores = {};
    if (!nombre.trim()) nuevos.nombre = ERROR_NOMBRE;
    if (!telefono.trim()) nuevos.telefono = ERROR_TELEFONO;
    if (pideDireccion && !direccion.trim()) nuevos.direccion = ERROR_DIRECCION;

    setErrores(nuevos);
    // El foco va al primero que falta, en el orden en que se leen.
    if (nuevos.nombre) return nombreRef.current?.focus();
    if (nuevos.telefono) return telefonoRef.current?.focus();
    if (nuevos.direccion) return direccionRef.current?.focus();

    const franja =
      franjas.find((f) => f.id === franjaId)?.etiqueta ?? FRANJA_CUALQUIERA.etiqueta;

    const armado = construirMensaje(lineas, {
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      email: email.trim() || undefined,
      entrega,
      direccion: direccion.trim() || undefined,
      franja,
    });

    setResultado(armado);
    if (armado.tipo !== "ok") return;

    const ventana = window.open(armado.link, "_blank", "noopener,noreferrer");
    setBloqueado(ventana === null);
    if (ventana === null) mostrarAviso("No se pudo abrir WhatsApp, tocá el enlace");
  }

  // Antes de hidratar no se sabe si la lista tiene algo: mostrar el estado
  // vacío acá haría parpadear "no tenés nada" a quien sí tiene productos.
  if (!hidratado) return null;

  if (lineas.length === 0) return <ConsultaVacia />;

  /*
    Una sola columna, en el orden en que se decide: qué estoy pidiendo, cómo
    lo recibo, quién soy, cuándo.

    El primer intento fue con el resumen en una barra lateral pegajosa. Se
    veía bien en desktop y estaba mal: para que el resumen quedara a la
    derecha, en el DOM tenía que ir después del formulario, así que un lector
    de pantalla escuchaba los campos antes de saber qué estaba pidiendo. El
    ancho acotado hace el mismo trabajo que la columna sin romper el orden.
  */
  return (
    <div className="flex max-w-2xl flex-col gap-12">
      <ResumenProductos />

      <div>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-10">
          {/* ---- 2 · cómo lo recibe ---- */}
          <fieldset>
            <legend className="type-h3 mb-1 text-ink">¿Cómo lo recibís?</legend>
            <p className="mb-5 text-[14px] text-muted">
              Es lo primero que necesitan saber para responderte.
            </p>

            <div className={`grid gap-4 ${HACE_ENVIOS ? "sm:grid-cols-2" : ""}`}>
              <OpcionEntrega
                seleccionada={entrega === "retiro"}
                onSelect={() => setEntrega("retiro")}
                titulo="Retirar en el local"
                // Derivado de config, no escrito a mano: si el comercio se
                // muda, esto cambia con el resto del sitio.
                detalle={`${DIRECCION}, Mendoza`}
              />
              {/*
                La opción de envío solo existe si el comercio hace envíos.
                HACE_ENVIOS hoy está en false porque no está confirmado: ver
                lib/config.ts. Además construirMensaje vuelve a forzar retiro
                del lado del mensaje, por si el estado llegara manipulado.
              */}
              {HACE_ENVIOS && (
                <OpcionEntrega
                  seleccionada={entrega === "envio"}
                  onSelect={() => setEntrega("envio")}
                  titulo="Envío a domicilio"
                  detalle="Coordinan el costo por WhatsApp"
                />
              )}
            </div>
          </fieldset>

          {/* ---- 3 · quién es ---- */}
          <fieldset className="flex flex-col gap-5">
            <legend className="type-h3 mb-4 text-ink">Tus datos</legend>

            <Campo
              id="consulta-nombre"
              etiqueta="Nombre y apellido"
              error={errores.nombre}
            >
              <input
                ref={nombreRef}
                id="consulta-nombre"
                name="nombre"
                type="text"
                autoComplete="name"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  if (errores.nombre) setErrores((x) => ({ ...x, nombre: undefined }));
                }}
                aria-invalid={errores.nombre ? true : undefined}
                aria-describedby={errores.nombre ? "consulta-nombre-error" : undefined}
                className={`${CAMPO} ${errores.nombre ? "border-red" : "border-muted"}`}
                placeholder="Cómo te llamás"
              />
            </Campo>

            <Campo
              id="consulta-telefono"
              etiqueta="Teléfono"
              error={errores.telefono}
            >
              <input
                ref={telefonoRef}
                id="consulta-telefono"
                name="telefono"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={telefono}
                onChange={(e) => {
                  setTelefono(e.target.value);
                  if (errores.telefono)
                    setErrores((x) => ({ ...x, telefono: undefined }));
                }}
                aria-invalid={errores.telefono ? true : undefined}
                aria-describedby={
                  errores.telefono ? "consulta-telefono-error" : undefined
                }
                className={`${CAMPO} ${errores.telefono ? "border-red" : "border-muted"}`}
                placeholder="261 555 1234"
              />
            </Campo>

            {/* La etiqueta dice "opcional" y no lleva asterisco de requerido:
                marcarlo en la etiqueta es lo que se lee, el asterisco hay que
                aprenderlo. */}
            <Campo id="consulta-email" etiqueta="Email (opcional)">
              <input
                id="consulta-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${CAMPO} border-muted`}
                placeholder="Por si prefieren escribirte"
              />
            </Campo>

            {/*
              El campo de dirección aparece con una transición de alto.

              El truco es grid-template-rows de 0fr a 1fr: anima hasta el alto
              real del contenido sin tener que medirlo en JS ni clavar un
              max-height inventado, que siempre queda corto o deja un salto al
              final. El hijo va con overflow hidden para que no se desborde
              mientras se abre.

              aria-hidden e inert cuando está cerrado: si no, el campo sigue
              en el orden de tabulación y un lector de pantalla lo anuncia
              aunque no se vea.
            */}
            {HACE_ENVIOS && (
              <div
                className="campo-plegable"
                data-abierto={pideDireccion ? "" : undefined}
                aria-hidden={pideDireccion ? undefined : true}
                inert={pideDireccion ? undefined : true}
              >
                <div className="campo-plegable__interior">
                  <Campo
                    id="consulta-direccion"
                    etiqueta="Dirección de envío"
                    error={errores.direccion}
                  >
                    <input
                      ref={direccionRef}
                      id="consulta-direccion"
                      name="direccion"
                      type="text"
                      autoComplete="street-address"
                      value={direccion}
                      onChange={(e) => {
                        setDireccion(e.target.value);
                        if (errores.direccion)
                          setErrores((x) => ({ ...x, direccion: undefined }));
                      }}
                      aria-invalid={errores.direccion ? true : undefined}
                      aria-describedby={
                        errores.direccion ? "consulta-direccion-error" : undefined
                      }
                      className={`${CAMPO} ${errores.direccion ? "border-red" : "border-muted"}`}
                      placeholder="Calle, número, ciudad"
                    />
                  </Campo>
                </div>
              </div>
            )}
          </fieldset>

          {/* ---- 4 · cuándo ---- */}
          <fieldset>
            <legend className="type-h3 mb-4 text-ink">¿Cuándo te queda cómodo?</legend>
            <div className="flex flex-wrap gap-2">
              {franjas.map((franja) => (
                <button
                  key={franja.id}
                  type="button"
                  onClick={() => setFranjaId(franja.id)}
                  aria-pressed={franjaId === franja.id}
                  className={`type-data min-h-11 border px-3 py-2 transition-colors duration-150 ${
                    franjaId === franja.id
                      ? "border-ink bg-ink text-bg"
                      : "border-muted text-ink hover:border-ink"
                  }`}
                >
                  {franja.etiqueta}
                </button>
              ))}
            </div>
          </fieldset>

          {/* ---- 5 · enviar ---- */}
          {resultado?.tipo === "demasiado-largo" ? (
            <p
              role="alert"
              className="border-l-2 border-red bg-surface px-4 py-3 text-[13px] text-muted"
            >
              {resultado.aviso}
            </p>
          ) : (
            <div>
              <Button
                type="submit"
                size="lg"
                icon={<IconWhatsApp className="h-4 w-4" />}
                className="w-full sm:w-auto"
              >
                Enviar consulta por WhatsApp
              </Button>
              <p className="mt-3 text-[13px] text-muted">
                Se abre WhatsApp con el mensaje escrito. Podés revisarlo antes de
                mandarlo.
              </p>
            </div>
          )}

          {resultado?.tipo === "ok" && (
            <div className="flex gap-4 border-t border-line pt-6">
              <TildeEnviado />
              <div>
                <DataLabel className="block text-muted">Consulta enviada</DataLabel>
                <p className="mt-2 text-[13px] text-muted">
                  Se abrió WhatsApp con el mensaje listo. Tu lista queda guardada
                  por si querés revisarla o mandar algo más.
                </p>
                {bloqueado && (
                  <a
                    href={resultado.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="type-data mt-3 inline-block text-red underline underline-offset-4"
                  >
                    Abrir WhatsApp
                  </a>
                )}
                <div className="mt-4">
                  <Button
                    variant="terciaria"
                    size="sm"
                    onClick={() => {
                      vaciar();
                      setResultado(null);
                    }}
                  >
                    Vaciar la lista
                  </Button>
                </div>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

/** Resumen de solo lectura. Para editar se vuelve al panel: dos lugares con
    los mismos controles se desincronizan en la cabeza de la persona. */
function ResumenProductos() {
  const { lineas, abrir } = useConsulta();

  return (
    <section
      aria-labelledby="resumen-titulo"
      className="border border-line bg-surface p-5"
    >
      <h2 id="resumen-titulo" className="type-h3 text-ink">
        Tu consulta
      </h2>
      <DataLabel className="mt-1 block text-muted">
        {lineas.length} producto{lineas.length === 1 ? "" : "s"}
      </DataLabel>

      <ul className="mt-5 flex flex-col gap-4">
        {lineas.map(({ producto, cantidad }) => {
          const Icono = CATEGORIA_ICONOS[producto.categoria];
          const conFoto = tieneFotoReal(producto);
          return (
            <li key={producto.slug} className="flex items-center gap-3">
              <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden border border-line bg-art">
                {conFoto ? (
                  <Image
                    src={producto.imagenes[0]}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                ) : (
                  <Icono className="h-5 w-5 text-muted" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <DataLabel className="block text-muted">{producto.marca}</DataLabel>
                <p className="font-sans text-[14px] font-semibold leading-snug text-ink">
                  {producto.nombre}
                </p>
              </div>
              <span className="type-data shrink-0 text-muted">×{cantidad}</span>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 border-t border-line pt-4">
        <Button variant="terciaria" size="sm" onClick={() => abrir()}>
          Cambiar cantidades
        </Button>
      </div>
    </section>
  );
}

function OpcionEntrega({
  seleccionada,
  onSelect,
  titulo,
  detalle,
}: {
  seleccionada: boolean;
  onSelect: () => void;
  titulo: string;
  detalle: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={seleccionada}
      className={`flex min-h-[6.5rem] flex-col justify-center gap-1 border-2 px-5 py-5 text-left transition-colors duration-150 ${
        seleccionada
          ? "border-ink bg-ink text-bg"
          : "border-muted text-ink hover:border-ink"
      }`}
    >
      <span className="font-sans text-[17px] font-semibold leading-tight">
        {titulo}
      </span>
      <span
        className={`text-[13px] ${seleccionada ? "text-bg/80" : "text-muted"}`}
      >
        {detalle}
      </span>
    </button>
  );
}

function Campo({
  id,
  etiqueta,
  error,
  children,
}: {
  id: string;
  etiqueta: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="type-data mb-2 block text-muted">
        {etiqueta}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-[13px] text-red">
          {error}
        </p>
      )}
    </div>
  );
}

function ConsultaVacia() {
  return (
    <div className="flex max-w-xl flex-col items-start py-6">
      <DataLabel className="block text-muted">Todavía no agregaste nada</DataLabel>
      <h2 className="type-h2 mt-3 text-ink">Tu consulta está vacía</h2>
      <p className="mt-4 text-muted">
        Agregá los productos que te interesan desde el catálogo y volvé acá para
        mandarlos todos juntos en un solo mensaje.
      </p>
      <div className="mt-8">
        <Button href="/catalogo" size="lg">
          Ver el catálogo
        </Button>
      </div>
    </div>
  );
}
