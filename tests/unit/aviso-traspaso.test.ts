import { describe, expect, it } from "vitest";
import { tocaAvisar, type EntradaAviso } from "@/server/inbox/aviso-traspaso";

/** 086 — Cuándo se le avisa al cliente que lo va a atender una persona. */

const traspaso = new Date("2026-12-31T12:00:00.000Z");
const antes = new Date(traspaso.getTime() - 60_000);
const despues = new Date(traspaso.getTime() + 60_000);
const base: EntradaAviso = {
  isTest: false,
  handoffAt: traspaso,
  handoffReason: "modelo",
  lastTeamOutAt: null,
  handoffNoticeAt: null,
  agenteEncendido: true,
  pendientes: [{ type: "text", text: "¿cuál es la diferencia?" }],
  ultimaSalida: "El calendario viene en el paquete 3.",
};

describe("tocaAvisar", () => {
  it.each(["cliente", "modelo", "error", "sin_respuesta"])("avisa si el traspaso fue por %s", (handoffReason) => {
    expect(tocaAvisar({ ...base, handoffReason })).toBe(true);
  });

  it("un aviso o una respuesta del equipo de ANTES del traspaso no cuentan", () => {
    expect(tocaAvisar({ ...base, handoffNoticeAt: antes, lastTeamOutAt: antes })).toBe(true);
  });

  it("un «sí» que contesta una pregunta del agente sí espera respuesta", () => {
    const si = { ...base, pendientes: [{ type: "text", text: "ok" }] };
    expect(tocaAvisar({ ...si, ultimaSalida: "¿Te gustaría agendar?" })).toBe(true);
    expect(tocaAvisar(si)).toBe(false);
  });

  it.each<[string, Partial<EntradaAviso>]>([
    ["es una conversación de prueba", { isTest: true }],
    ["el agente está apagado", { agenteEncendido: false }],
    ["no hay traspaso (pausa a mano)", { handoffAt: null, handoffReason: null }],
    ["ya la lleva una persona", { handoffReason: "manual_reply" }],
    ["el agente se retiró por hostilidad", { handoffReason: "hostilidad" }],
    ["ya no se le puede escribir", { handoffReason: "ventana" }],
    ["ya se avisó en este traspaso", { handoffNoticeAt: despues }],
    ["el equipo ya contestó después del traspaso", { lastTeamOutAt: despues }],
    ["el agente se despidió: no hay nada pendiente", { pendientes: [] }],
    ["solo dio las gracias", { pendientes: [{ type: "text", text: "Gracias!" }] }],
  ])("calla si %s", (_, cambio) => {
    expect(tocaAvisar({ ...base, ...cambio })).toBe(false);
  });
});
