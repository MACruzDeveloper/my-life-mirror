// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter } from "react-router";
import { DecisionsSection } from "@modules/decisions/ui/DecisionsSection";
import { dayFromToday } from "@shared/domain/localDays";
import { withClient } from "../../../helpers/queryClient";

const DUE = { id: "d1", title: "Ir al concierto", decidedOn: dayFromToday(-1), influences: ["friends"], reviewOn: dayFromToday(0) };

/** La API, en pequeño: responde según la dirección y el método, y guarda lo que se le envía. */
function fakeApi() {
  const sent: { method: string; body: Record<string, unknown> }[] = [];
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : {};
    if (method !== "GET") sent.push({ method, body });
    let json: unknown = [];
    if (url === "/api/categories/decisions" && method === "GET") json = [DUE];
    if (method === "POST") json = { id: "d2", influences: [], ...body };
    if (method === "PATCH") json = { ...DUE, outcome: body.outcome, wouldRepeat: body.wouldRepeat, reviewedAt: new Date().toISOString() };
    return { ok: true, status: 200, json: async () => json };
  });
  vi.stubGlobal("fetch", fetchMock);
  return sent;
}

const renderSection = () => render(withClient(<MemoryRouter><DecisionsSection /></MemoryRouter>));

describe("DecisionsSection (RF-51)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("una decisión a la que le toca la revisión pregunta por separado cómo salió y si se repetiría, y luego dice lo que significan juntas", async () => {
    const sent = fakeApi();
    renderSection();

    const due = (await screen.findByText("Ir al concierto")).closest("li")!;
    const save = within(due).getByRole("button", { name: "Guardar la revisión" });
    fireEvent.click(within(due).getByRole("button", { name: "Bien" }));
    expect(save).toBeDisabled();
    fireEvent.click(within(due).getByRole("button", { name: "No" }));
    fireEvent.click(save);

    expect(sent).toEqual([{ method: "PATCH", body: { id: "d1", outcome: "good", wouldRepeat: "no" } }]);
    expect(await screen.findByText(/a veces algo sale bien por suerte/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Revisadas" })).toBeInTheDocument();
  });

  it("apunta una decisión con sus respuestas cerradas y el día de la revisión contado desde hoy", async () => {
    const sent = fakeApi();
    renderSection();

    fireEvent.click(await screen.findByRole("button", { name: "Apuntar una decisión" }));
    fireEvent.change(screen.getByRole("textbox", { name: /qué decidiste/i }), { target: { value: "  Apuntarme a inglés " } });
    fireEvent.click(screen.getByRole("button", { name: "A cara o cruz" }));
    fireEvent.click(screen.getByRole("button", { name: "En una semana" }));
    fireEvent.click(screen.getByRole("button", { name: "Apuntar" }));

    expect(sent).toEqual([{ method: "POST", body: { title: "Apuntarme a inglés", decidedOn: dayFromToday(0), reviewOn: dayFromToday(7), influences: ["coin"] } }]);
    expect(await screen.findByRole("status")).toHaveTextContent("Apuntada");
    expect(within(screen.getByRole("heading", { name: "Más adelante" }).parentElement!).getByText("Apuntarme a inglés")).toBeInTheDocument();
  });
});
