/**
 * Self-test E2E de comportamiento — 086: el cliente sabe que lo atenderá una persona.
 *
 * Conduce la app real con el wa-mock y el cerebro falso
 * (`scripts/lib/cerebro-falso.mjs`). Las horas se mueven en la base.
 *
 * Uso: node --env-file=.env scripts/e2e-aviso-traspaso.mjs
 * Sale con código 1 si algún check falla. Guion: tests/e2e/us-aviso-traspaso.md.
 */
import postgres from "postgres";
import {
  apagarAgente,
  encenderAgente,
  levantarCerebroFalso,
  urlDelDespacho,
} from "./lib/cerebro-falso.mjs";

const BASE = process.env.APP_BASE_URL ?? "http://localhost:3000";
const BOT_KEY = process.env.BOT_API_KEY ?? "";
const COALESCE = Number(process.env.AGENT_COALESCE_MS ?? 6000);
const PN = "PN-E2E-1";
const RUN = Date.now().toString(36);
const DIGITOS = String(Date.now() % 1_000_000).padStart(6, "0");
const telefono = (n) => `52155${DIGITOS}${String(n).padStart(2, "0")}`;
const TRAS_LA_VENTANA = COALESCE + 4000;

if (!process.env.DATABASE_URL) {
  console.error("Falta DATABASE_URL: este guion mueve horas en la base.");
  process.exit(2);
}
const sql = postgres(process.env.DATABASE_URL, { max: 2, onnotice: () => {} });

let cookie = "";
let failures = 0;
let checks = 0;

function ok(name, cond, extra = "") {
  checks++;
  if (cond) console.log(`  OK  ${name}`);
  else {
    failures++;
    console.log(`  FAIL ${name}${extra ? ` — ${extra}` : ""}`);
  }
}

async function api(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: {
      "content-type": "application/json",
      origin: BASE,
      ...(cookie ? { cookie } : {}),
      ...(opts.headers ?? {}),
    },
  });
  const setCookie = res.headers.getSetCookie?.() ?? [];
  if (setCookie.length) cookie = setCookie.map((c) => c.split(";")[0]).join("; ");
  const texto = await res.text();
  let json = null;
  try {
    json = texto ? JSON.parse(texto) : null;
  } catch {}
  return { res, json, texto };
}

/** Como el cerebro: con la llave y sin la sesión del operador. */
async function bot(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": BOT_KEY },
    body: JSON.stringify(body),
  });
  return { res, json: await res.json().catch(() => null) };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function hasta(cond, ms = 15000, paso = 200) {
  const fin = Date.now() + ms;
  for (;;) {
    const v = await cond();
    if (v) return v;
    if (Date.now() > fin) return null;
    await sleep(paso);
  }
}

let nMensaje = 0;
let nCliente = 0;
function cliente(nombre) {
  const from = telefono(++nCliente);
  const name = `${nombre} ${RUN}`;
  return {
    name,
    manda: (text) => {
      nMensaje++;
      return api("/api/dev/wa-mock/inbound", {
        method: "POST",
        body: JSON.stringify({ phoneNumberId: PN, from, name, text, waMessageId: `wamid.aviso.${RUN}.${nMensaje}` }),
      });
    },
  };
}

const conversaciones = async () => (await api("/api/conversations")).json?.conversations ?? [];
const convDe = (name) => hasta(async () => (await conversaciones()).find((c) => c.contact.name === name));
const convPorId = async (id) => (await conversaciones()).find((c) => c.id === id);
const mensajesDe = async (id) => (await api(`/api/conversations/${id}/messages`)).json?.messages ?? [];
const avisosDe = async (id) => (await mensajesDe(id)).filter((m) => m.origin === "aviso");

/** El cliente escribe, se espera a que entre y a que venza la ventana de agrupado. */
async function escribeYEspera(c, texto, convId, entrantes) {
  await c.manda(texto);
  if (convId) {
    await hasta(async () => (await mensajesDe(convId)).filter((m) => m.direction === "in").length >= entrantes);
  }
  await sleep(TRAS_LA_VENTANA);
}

/**
 * «Pasaron N horas»: se corre hacia atrás todo lo de la conversación (el
 * traspaso, la última salida del equipo y los mensajes), sin cambiar su orden.
 */
async function envejecer(id, horas) {
  await sql`update conversation set
      handoff_at = handoff_at - make_interval(hours => ${horas}),
      last_team_out_at = last_team_out_at - make_interval(hours => ${horas})
    where id = ${id}`;
  await sql`update message set created_at = created_at - make_interval(hours => ${horas})
    where conversation_id = ${id}`;
}

// ---------------------------------------------------------------------------

async function main() {
  const cerebro = await levantarCerebroFalso({
    base: BASE,
    botKey: BOT_KEY,
    url: urlDelDespacho(),
    responder: "todas",
    pensarPorElCrm: false,
  });
  try {
    await preparar();
    await traspasoEquivocado(cerebro);
    await traspasoConDespedida(cerebro);
    await fallaSinContestar(cerebro);
    await contestaUnaPersona(cerebro);
  } catch (err) {
    ok("guion", false, `Error conduciendo el guion: ${err instanceof Error ? err.stack : err}`);
  } finally {
    if (cookie) await apagarAgente(api).catch(() => {});
    await cerebro.apagar().catch(() => {});
    await sql.end();
  }
  console.log(`\n${checks - failures}/${checks} checks en verde`);
  process.exit(failures > 0 ? 1 : 0);
}

async function preparar() {
  console.log("== Setup ==");
  const email = "e2e@vocero.test";
  const password = "password-e2e-123";
  let su = await api("/api/auth/sign-up/email", {
    method: "POST",
    body: JSON.stringify({ email, password, name: "Operador E2E" }),
  });
  if (!su.res.ok) {
    su = await api("/api/auth/sign-in/email", { method: "POST", body: JSON.stringify({ email, password }) });
  }
  ok("registro o login del operador", su.res.ok, su.texto);
  const conn = await api("/api/settings/whatsapp", {
    method: "PUT",
    body: JSON.stringify({ wabaId: "WABA-E2E", phoneNumberId: PN, token: "tok-e2e" }),
  });
  ok("conexión de WhatsApp guardada (wa-mock)", conn.res.ok, conn.texto);
  const enc = await encenderAgente(api);
  ok("el interruptor del Agente se enciende (cerebro falso sano)", enc.res.ok, `${enc.res.status} ${enc.texto}`);
}

/** La conversación con su primera respuesta del cerebro ya en el hilo. */
async function conversacionAtendida(cerebro, nombre) {
  const c = cliente(nombre);
  await escribeYEspera(c, "hola, ¿qué paquetes manejan?");
  const cv = await convDe(c.name);
  await hasta(async () => cerebro.respuestasDe(cv.id).length >= 1);
  return { c, id: cv.id };
}

async function traspasoEquivocado(cerebro) {
  console.log("\n== 1 · El agente contesta, traspasa y el cliente sigue preguntando ==");
  const { c, id } = await conversacionAtendida(cerebro, "Cliente Pregunta");
  await bot("/api/bot/handoff", { conversationId: id, reason: "modelo" });
  await sleep(1000);
  ok("al traspasar no hay aviso: la última palabra es del agente", (await avisosDe(id)).length === 0);

  await c.manda("¿cuál es la diferencia entre el 2 y el 3?");
  const llego = await hasta(async () => (await avisosDe(id)).length === 1);
  const [aviso] = await avisosDe(id);
  ok("el cliente pregunta y recibe el aviso", !!llego && /persona de nuestro equipo/.test(aviso?.text ?? ""), JSON.stringify(aviso));
  ok("la IA sigue en pausa y la conversación sigue esperando a una persona", !!(await convPorId(id))?.handoffAt && !!(await convPorId(id))?.espera, JSON.stringify(await convPorId(id)));

  await Promise.all([c.manda("¿hola?"), c.manda("¿siguen ahí?")]);
  await sleep(2000);
  ok("si insiste no se repite", (await avisosDe(id)).length === 1, `${(await avisosDe(id)).length} avisos`);

  await envejecer(id, 25);
  const antes = cerebro.turnos(id).length;
  await escribeYEspera(c, "entonces, ¿me ayudan?", id, 5);
  const t = cerebro.turnos(id);
  const textos = (t.at(-1)?.evento?.messages ?? []).map((m) => m.text);
  ok(
    "cuando la IA vuelve recibe también la pregunta anterior al aviso",
    t.length === antes + 1 && textos.includes("¿cuál es la diferencia entre el 2 y el 3?") && textos.includes("entonces, ¿me ayudan?"),
    JSON.stringify(textos)
  );

  await bot("/api/bot/handoff", { conversationId: id, reason: "modelo" });
  await c.manda("¿y el paquete 4?");
  ok("en un traspaso nuevo se vuelve a avisar", !!(await hasta(async () => (await avisosDe(id)).length === 2)), `${(await avisosDe(id)).length} avisos`);
}

async function traspasoConDespedida(cerebro) {
  console.log("\n== 2 · El cliente pide una persona y el agente se despide ==");
  const c = cliente("Cliente Humano");
  await escribeYEspera(c, "quiero hablar con un asesor");
  const { id } = await convDe(c.name);
  ok("hubo traspaso", !!(await hasta(async () => (await convPorId(id))?.handoffAt)));
  await c.manda("gracias");
  await sleep(2000);
  ok("la despedida basta: ni el traspaso ni un «gracias» mandan el aviso", (await avisosDe(id)).length === 0);
  void cerebro;
}

async function fallaSinContestar(cerebro) {
  console.log("\n== 3 · El agente falla sin contestar ==");
  cerebro.estado.callar = () => true;
  const c = cliente("Cliente Falla");
  await escribeYEspera(c, "¿cuánto cuesta?");
  const { id } = await convDe(c.name);
  await bot("/api/bot/handoff", { conversationId: id, reason: "error" });
  ok("el aviso sale al traspasar, sin que el cliente insista", !!(await hasta(async () => (await avisosDe(id)).length === 1)));
  cerebro.estado.callar = null;
}

async function contestaUnaPersona(cerebro) {
  console.log("\n== 4 · Ya contestó una persona ==");
  const { c, id } = await conversacionAtendida(cerebro, "Cliente Equipo");
  await api(`/api/conversations/${id}/messages`, { method: "POST", body: JSON.stringify({ text: "Te atiendo yo" }) });
  await c.manda("¿me mandas los precios?");
  await sleep(2000);
  ok("no hay aviso", (await avisosDe(id)).length === 0);
}

main();
