import { eq, and, desc, isNotNull, isNull, lt, ne, or } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { scoped } from "@/lib/db/tenant";
import { rafagaDe } from "@/server/brains/deliver";
import { fechaMensajeParaDespacho } from "@/server/brains/fecha-mensaje";
import { todoEsCierre } from "@/server/dispatch/cierres";
import { sendText } from "@/server/inbox/send";

/**
 * 086 — Que el cliente sepa que lo va a atender una persona.
 *
 * Con un traspaso abierto nada se le despacha al cerebro: si el cliente
 * escribía, solo veía silencio. Ahora, mientras nadie del equipo haya
 * contestado, recibe UN aviso fijo por traspaso.
 *
 * La regla es una sola: se avisa cuando la última palabra es del cliente. Por
 * eso vale llamarla en dos momentos: al abrirse el traspaso (si el agente se
 * despidió no hay nada pendiente y calla; si falló sin contestar, avisa) y
 * cada vez que el cliente escribe durante la pausa.
 *
 * No es un turno del agente (036): no contesta nada ni usa el modelo.
 */
export const TEXTO_AVISO_TRASPASO =
  "Gracias por tu mensaje. Una persona de nuestro equipo te va a contestar por aquí en cuanto pueda.";

/**
 * Fuera quedan `manual_reply` (ya lo atiende una persona), `hostilidad` (el
 * agente se retiró a propósito) y `ventana` (ya no se le puede escribir).
 */
export const MOTIVOS_CON_AVISO = ["cliente", "modelo", "error", "sin_respuesta"] as const;

export type EntradaAviso = {
  isTest: boolean;
  handoffAt: Date | null;
  handoffReason: string | null;
  lastTeamOutAt: Date | null;
  /** Cuándo se avisó por última vez; de un traspaso anterior no cuenta. */
  handoffNoticeAt: Date | null;
  agenteEncendido: boolean;
  /** Lo que el cliente escribió y nadie ha contestado. */
  pendientes: readonly { type: string; text: string | null }[];
  ultimaSalida: string | null;
};

/** Pura: ¿toca avisarle al cliente? */
export function tocaAvisar(e: EntradaAviso): boolean {
  if (e.isTest || !e.agenteEncendido || !e.handoffAt) return false;
  if (!(MOTIVOS_CON_AVISO as readonly string[]).includes(e.handoffReason ?? "")) return false;
  if (e.handoffNoticeAt && e.handoffNoticeAt >= e.handoffAt) return false;
  if (e.lastTeamOutAt && e.lastTeamOutAt >= e.handoffAt) return false;
  return e.pendientes.length > 0 && !todoEsCierre(e.pendientes, e.ultimaSalida);
}

/**
 * Manda el aviso si toca. Nunca lanza: el mensaje del cliente ya está en la
 * bandeja y el traspaso ya ocurrió; un aviso que no salió solo queda en el log.
 */
export async function avisarTraspasoSiToca(
  organizationId: string,
  conversationId: string
): Promise<boolean> {
  try {
    const db = getDb();
    const c = schema.conversation;
    const m = schema.message;
    const [conv] = await db
      .select()
      .from(c)
      .where(scoped(c.organizationId, organizationId, eq(c.id, conversationId)))
      .limit(1);
    if (!conv?.handoffAt) return false;

    const [perfil] = await db
      .select({ enabled: schema.agentProfile.enabled })
      .from(schema.agentProfile)
      .where(scoped(schema.agentProfile.organizationId, organizationId))
      .limit(1);
    const [ultima] = await db
      .select({ text: m.text })
      .from(m)
      .where(
        scoped(
          m.organizationId,
          organizationId,
          and(eq(m.conversationId, conversationId), eq(m.direction, "out"), ne(m.origin, "aviso"))
        )
      )
      .orderBy(desc(fechaMensajeParaDespacho(conv.channel)))
      .limit(1);

    const toca = tocaAvisar({
      ...conv,
      agenteEncendido: perfil?.enabled === true,
      pendientes: await rafagaDe(organizationId, conversationId, [], conv.channel),
      ultimaSalida: ultima?.text ?? null,
    });
    if (!toca) return false;

    // La sección crítica: dos mensajes seguidos del cliente, un solo aviso. Se
    // vuelve a mirar lo que pudo cambiar: la IA volvió, o ya escribió alguien.
    const reclamado = await db
      .update(c)
      .set({ handoffNoticeAt: new Date() })
      .where(
        scoped(
          c.organizationId,
          organizationId,
          and(
            eq(c.id, conversationId),
            isNotNull(c.handoffAt),
            or(isNull(c.handoffNoticeAt), lt(c.handoffNoticeAt, c.handoffAt)),
            or(isNull(c.lastTeamOutAt), lt(c.lastTeamOutAt, c.handoffAt))
          )
        )
      )
      .returning({ id: c.id });
    if (!reclamado[0]) return false;

    try {
      await sendText({
        organizationId,
        conversationId,
        text: TEXTO_AVISO_TRASPASO,
        aiGenerated: true,
        aviso: true,
      });
    } catch (err) {
      // No salió: que el siguiente mensaje del cliente lo vuelva a intentar.
      await db
        .update(c)
        .set({ handoffNoticeAt: null })
        .where(scoped(c.organizationId, organizationId, eq(c.id, conversationId)));
      throw err;
    }
    return true;
  } catch (err) {
    console.warn(
      `[aviso] no se pudo avisar del traspaso en ${conversationId}:`,
      err instanceof Error ? err.message : err
    );
    return false;
  }
}
