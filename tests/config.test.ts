import { describe, expect, it } from "vitest";
import {
  esMarcaOficial,
  horariosLegibles,
  horariosSchema,
  HORARIOS,
  MARCAS_OFICIALES,
  textoRevendedorOficial,
} from "@/lib/config";

/* Horario real del comercio: lunes a sábado de 10:00 a 19:00 en una sola
   franja continua (sin corte de siesta), domingo cerrado. */

describe("horariosLegibles", () => {
  const legibles = horariosLegibles();

  it('agrupa lunes a sábado en una sola línea: "Lunes a sábado"', () => {
    expect(legibles[0].dias).toBe("Lunes a sábado");
    expect(legibles[0].horas).toBe("10:00 a 19:00");
  });

  it('el domingo se lee como "Cerrado"', () => {
    const domingo = legibles.find((h) => h.dias === "Domingo");
    expect(domingo?.horas).toBe("Cerrado");
  });

  it("no repite una línea por día: agrupa las siete en dos", () => {
    expect(legibles).toHaveLength(2);
  });

  it("una sola franja continua: la línea no une horarios con «y»", () => {
    expect(legibles[0].horas).not.toContain(" y ");
  });
});

describe("horariosSchema", () => {
  const specs = horariosSchema();

  it("una sola franja continua emite una sola entrada", () => {
    expect(specs).toHaveLength(1);
  });

  it("omite los días sin franjas (domingo cerrado no aparece)", () => {
    const dias = specs.flatMap((s) =>
      Array.isArray(s.dayOfWeek) ? s.dayOfWeek : [s.dayOfWeek],
    );
    expect(dias).not.toContain("Sunday");
  });

  it("agrupa lunes a sábado como array de días en inglés", () => {
    expect(specs[0].dayOfWeek).toEqual([
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ]);
  });

  it("abre 10:00 y cierra 19:00", () => {
    expect(specs[0]).toMatchObject({ opens: "10:00", closes: "19:00" });
  });

  it("todas las horas están en formato HH:MM de 24 horas", () => {
    for (const s of specs) {
      expect(s.opens).toMatch(/^\d{2}:\d{2}$/);
      expect(s.closes).toMatch(/^\d{2}:\d{2}$/);
    }
  });

  it("todas las entradas declaran el @type correcto", () => {
    for (const s of specs) {
      expect(s["@type"]).toBe("OpeningHoursSpecification");
    }
  });
});

describe("HORARIOS (dato fuente)", () => {
  it("cubre los siete días", () => {
    expect(HORARIOS).toHaveLength(7);
  });

  it("ningún día laborable tiene corte de siesta", () => {
    for (const dia of HORARIOS) {
      expect(dia.franjas.length).toBeLessThanOrEqual(1);
    }
  });
});

describe("esMarcaOficial", () => {
  it("hoy solo Yamaha está confirmada como oficial", () => {
    expect(MARCAS_OFICIALES).toEqual(["Yamaha"]);
  });

  it("la marca del array da true", () => {
    expect(esMarcaOficial("Yamaha")).toBe(true);
  });

  it("una marca fuera del array da false, aunque sea muy conocida", () => {
    expect(esMarcaOficial("Takamine")).toBe(false);
    expect(esMarcaOficial("Pearl")).toBe(false);
  });

  it("es sensible a mayúsculas y espacios: no adivina coincidencias parciales", () => {
    expect(esMarcaOficial("yamaha")).toBe(false);
    expect(esMarcaOficial(" Yamaha")).toBe(false);
    expect(esMarcaOficial("Yamaha Music")).toBe(false);
  });

  it("agregar una segunda marca al array la propaga sin tocar la función", () => {
    const conDosOficiales = ["Yamaha", "Takamine"];
    expect(esMarcaOficial("Yamaha", conDosOficiales)).toBe(true);
    expect(esMarcaOficial("Takamine", conDosOficiales)).toBe(true);
    expect(esMarcaOficial("Pearl", conDosOficiales)).toBe(false);
  });

  it("con el array vacío, ninguna marca es oficial", () => {
    expect(esMarcaOficial("Yamaha", [])).toBe(false);
  });
});

describe("textoRevendedorOficial", () => {
  it("con una sola marca, la nombra directamente", () => {
    expect(textoRevendedorOficial(["Yamaha"])).toBe("Revendedor oficial Yamaha");
  });

  it("con el array por defecto (hoy, una marca) da el mismo texto", () => {
    expect(textoRevendedorOficial()).toBe("Revendedor oficial Yamaha");
  });

  it("con dos marcas las une con 'y', sin coma final", () => {
    expect(textoRevendedorOficial(["Yamaha", "Takamine"])).toBe(
      "Revendedor oficial Yamaha y Takamine",
    );
  });

  it("con tres o más, todas menos la última van separadas por coma", () => {
    expect(textoRevendedorOficial(["Yamaha", "Takamine", "Pearl"])).toBe(
      "Revendedor oficial Yamaha, Takamine y Pearl",
    );
  });

  it("con el array vacío no inventa un texto vacío raro", () => {
    expect(textoRevendedorOficial([])).toBe("");
  });
});
