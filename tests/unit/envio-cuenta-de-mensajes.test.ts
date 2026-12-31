import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * 065 — El envío nombra la Cuenta de mensajes (`messaging_account_id`). Se
 * habla con el cliente real (`graphRequest`) sobre un `fetch` falso.
 */

vi.mock("@/lib/env", () => ({
  getEnv: () => ({
    META_GRAPH_BASE_URL: "https://graph.facebook.com",
    META_GRAPH_API_VERSION: "v25.0",
  }),
}));

import { callGraphSend } from "@/server/inbox/send";
import type { Credentials } from "@/server/whatsapp/credentials";

const base: Credentials = {
  id: "mc_1",
  organizationId: "org_1",
  wabaId: "WABA",
  messagingAccountId: "CUENTA-MENSAJES",
  phoneNumberId: "PHONE",
  displayPhoneNumber: null,
  verifiedName: null,
  status: "connected",
  coexistence: false,
  token: "token-secreto",
};

const mensaje = {
  messaging_product: "whatsapp",
  to: "525500000000",
  type: "text",
  text: { body: "hola cliente" },
};

const fetchMock = vi.fn<typeof fetch>();
const cuerpoEnviado = () => JSON.parse(String(fetchMock.mock.calls[0]![1]!.body));

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("callGraphSend y la Cuenta de mensajes", () => {
  it("la nombra en el envío y conserva el resto del mensaje", async () => {
    fetchMock.mockResolvedValue(Response.json({ messages: [{ id: "wamid.1" }] }));
    await expect(callGraphSend(base, mensaje)).resolves.toBe("wamid.1");
    expect(fetchMock.mock.calls[0]![0]).toBe("https://graph.facebook.com/v25.0/PHONE/messages");
    expect(cuerpoEnviado()).toEqual({ ...mensaje, messaging_account_id: "CUENTA-MENSAJES" });
  });

  it.each([null, ""])("sin ella (%j) el envío no cambia", async (messagingAccountId) => {
    fetchMock.mockResolvedValue(Response.json({ messages: [{ id: "wamid.2" }] }));
    await callGraphSend({ ...base, messagingAccountId }, mensaje);
    expect(cuerpoEnviado()).toEqual(mensaje);
  });

  it("un rechazo deja los códigos en el registro, sin datos del cliente ni token", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    fetchMock.mockResolvedValue(
      Response.json(
        {
          error: {
            message: "Application does not have permission for this action",
            code: 10,
            error_subcode: 2593181,
          },
        },
        { status: 400 }
      )
    );
    await expect(callGraphSend(base, mensaje)).rejects.toMatchObject({
      code: "meta_error",
      metaCode: 10,
    });
    const linea = warn.mock.calls.flat().join(" ");
    expect(linea).toContain("código 10, subcódigo 2593181");
    for (const privado of ["525500000000", "hola cliente", "token-secreto", "CUENTA-MENSAJES"]) {
      expect(linea).not.toContain(privado);
    }
  });
});
