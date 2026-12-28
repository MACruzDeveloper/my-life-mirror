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
function fakeApi(list: unknown[] = [DUE]) {
  const sent: { method: string; body: Record<string, unknown> }[] = [];
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : {};
    if (method !== "GET") sent.push({ method, body });
    let json: unknown = [];
    if (url === "/api/categories/decisions" && method === "GET") json = list;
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

  it("«Ayúdame a decidir» acompaña paso a paso sin enviar nada y, al elegir, deja la decisión lista para apuntar", async () => {
    const sent = fakeApi();
    renderSection();

    fireEvent.click(await screen.findByRole("button", { name: "Ayúdame a decidir" }));
    fireEvent.change(screen.getByRole("textbox", { name: /qué tienes que decidir/i }), { target: { value: "¿Me mudo?" } });
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Opción 1" }), { target: { value: "Mudarme" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Opción 2" }), { target: { value: "Quedarme" } });
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));

    // Pros y contras de «Mudarme»: un contra que pesa mucho puede más que un pro pequeño.
    fireEvent.change(screen.getByRole("textbox", { name: "Un pro" }), { target: { value: "Más luz" } });
    fireEvent.click(screen.getByRole("button", { name: "Añadir el pro" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Un contra" }), { target: { value: "Más caro" } });
    fireEvent.change(screen.getByRole("combobox", { name: "Cuánto pesa el contra" }), { target: { value: "3" } });
    fireEvent.click(screen.getByRole("button", { name: "Añadir el contra" }));
    expect(screen.getByRole("img", { name: /pros 1, contras 3\. pesan más los contras/i })).toBeInTheDocument();

    // Los demás pasos se pueden saltar; con una sola decisión en el diario, no hay «lo que te funcionó antes».
    while (!screen.queryByRole("heading", { name: /¿con qué te quedas\?/i })) fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(screen.queryByText(/te funcionó antes/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Mudarme" }));
    fireEvent.click(screen.getByRole("button", { name: "Apuntarla en el diario" }));

    expect(sent).toEqual([]);
    expect(screen.getByRole("textbox", { name: /qué decidiste/i })).toHaveValue("¿Me mudo? — Mudarme");
    // Cancelar no dice que se haya apuntado.
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.getByRole("status")).not.toHaveTextContent("Apuntada");
  });

  it("desde 8 revisadas dice lo que se repite, contado y como algo que aparece, no como consejo", async () => {
    const reviewed = (index: number, outcome: string, wouldRepeat: string, influences: string[]) => ({ id: `r${index}`, title: `Decisión ${index}`, decidedOn: dayFromToday(-30), influences, reviewOn: dayFromToday(-1), outcome, wouldRepeat, feeling: "rushed", reviewedAt: new Date().toISOString() });
    fakeApi([
      ...[0, 1, 2].map((index) => reviewed(index, "good", "no", ["friends"])),
      ...[3, 4, 5, 6, 7].map((index) => reviewed(index, "bad", "no", ["coin"])),
    ]);
    renderSection();

    const patterns = await screen.findByRole("region", { name: "Lo que se repite" });
    expect(patterns).toHaveTextContent("De tus 3 decisiones que salieron bien, en 3 tuviste en cuenta «Amigos».");
    expect(patterns).toHaveTextContent("no un consejo");
  });
});
