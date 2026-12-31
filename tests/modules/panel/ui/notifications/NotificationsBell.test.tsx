// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter } from "react-router";
import { EVENTS_KEY } from "@modules/agenda/ui/queries";
import { NotificationsBell } from "@modules/panel/ui/notifications/NotificationsBell";
import { createTestClient, withClient } from "../../../../helpers/queryClient";

const NOTIFICATIONS_URL = "/api/agenda/notifications?today=2026-10-14";
const BODA = { kind: "event", id: "event:e1", eventId: "e1", title: "Boda de Marta", categories: [{ catalogId: "k-social", name: "Vida social" }], link: "/perfil/entrevista" };
const LABELS = [{ catalogId: "k-social", key: "vidaSocial", translations: { es: { name: "Vida social", description: "" } } }];

function serve(notifications: unknown[]) {
  const fetchMock = vi.fn((url: string) => Promise.resolve({ ok: true, json: async () => (url === NOTIFICATIONS_URL ? notifications : url === "/api/categories/translations" ? LABELS : []) }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderBell(client = createTestClient()) {
  return render(withClient(<MemoryRouter><NotificationsBell /></MemoryRouter>, client));
}

describe("NotificationsBell", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 9, 14, 12));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("pide los avisos en una sola llamada, con el día del navegador; al abrirla se ven y el contador desaparece, también al volver", async () => {
    const fetchMock = serve([BODA]);
    const view = renderBell();

    const bell = await screen.findByRole("button", { name: "Avisos: 1 nuevo" });
    // Solo los avisos y los nombres de las categorías (compartidos con toda la app).
    expect(fetchMock.mock.calls.map(([url]) => url).sort()).toEqual([NOTIFICATIONS_URL, "/api/categories/translations"]);
    fireEvent.click(bell);

    const list = within(screen.getByRole("dialog", { name: "Avisos" }));
    expect(list.getByRole("link", { name: /¿cómo fue «boda de marta»\?.*vida social/i })).toHaveAttribute("href", "/perfil/entrevista");
    view.unmount();

    renderBell();
    expect(await screen.findByRole("button", { name: "Avisos" })).toBeInTheDocument();
  });

  it("marca en negrita lo importante, y lo que escribe el usuario se ve como texto aunque lleve etiquetas", async () => {
    serve([{ ...BODA, title: "<strong>Cena</strong> <0>x</0>" }]);
    renderBell();

    fireEvent.click(await screen.findByRole("button", { name: "Avisos: 1 nuevo" }));

    const link = within(screen.getByRole("dialog", { name: "Avisos" })).getByRole("link");
    expect([...link.querySelectorAll("strong")].map((bold) => bold.textContent)).toEqual(["<strong>Cena</strong> <0>x</0>", "Vida social"]);
  });

  it("SEC-07: dice cuánto se borrará, hasta qué día y de antes de cuándo, y enlaza a Privacidad y datos", async () => {
    serve([{ kind: "expiry", id: "expiry:2027-01-03", notes: 4, experiences: 1, decisions: 0, until: "2027-01-07", before: "2026-01-07", link: "/perfil/datos" }]);
    renderBell();

    fireEvent.click(await screen.findByRole("button", { name: "Avisos: 1 nuevo" }));

    const link = within(screen.getByRole("dialog", { name: "Avisos" })).getByRole("link");
    expect(link).toHaveTextContent("Antes del 7 de enero de 2027 se borrarán 4 notas y 1 experiencia de antes del 7 de enero de 2026.");
    expect(link).toHaveAttribute("href", "/perfil/datos");
  });

  it("no repite la invitación de un evento que ya se cerró en Inicio (se guarda en este navegador); sin avisos, lo dice", async () => {
    window.localStorage.setItem("mlm.eventFollowUpsDismissed", JSON.stringify(["e1"]));
    serve([BODA]);
    renderBell();

    fireEvent.click(await screen.findByRole("button", { name: "Avisos" }));

    expect(screen.getByText(/no tienes avisos/i)).toBeInTheDocument();
  });

  it("cuando otra pantalla cambia algo que da avisos (aquí, un evento nuevo), vuelve a pedirlos", async () => {
    serve([]);
    const client = createTestClient();
    renderBell(client);
    await screen.findByRole("button", { name: "Avisos" });

    const again = serve([BODA]);
    act(() => client.setQueryData(EVENTS_KEY, [{ id: "e1", title: "Boda de Marta", day: "2026-10-10", categoryIds: ["c1"] }]));

    expect(await screen.findByRole("button", { name: "Avisos: 1 nuevo" })).toBeInTheDocument();
    expect(again.mock.calls.map(([url]) => url)).toEqual([NOTIFICATIONS_URL]);
  });
});
