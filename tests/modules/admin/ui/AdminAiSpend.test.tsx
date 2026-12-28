// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { withClient } from "../../../helpers/queryClient";
import { AdminAiSpend } from "@modules/admin/ui/AdminAiSpend";

const MONTH = { from: "2026-12-01T00:00:00.000Z", calls: 3, totalUsd: 0.0009, byLabel: [{ label: "writer", calls: 2, costUsd: 0.0006 }, { label: "suggester", calls: 1, costUsd: 0.0003 }] };

function stubFetch(summary: unknown) {
  const fetchMock = vi.fn((_url: string, init?: RequestInit) =>
    Promise.resolve(init?.method ? { ok: true, status: 201, json: async () => ({}) } : { ok: true, status: 200, json: async () => summary }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("AdminAiSpend (ADM-07)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("el saldo estimado, con el aviso de recargar si baja de 1 USD, y el gasto del mes por función", async () => {
    stubFetch({ month: MONTH, balance: { checkedUsd: 1.2, checkedAt: "2026-12-20T10:00:00.000Z", spentSinceUsd: 0.3, estimatedUsd: 0.9, low: true }, checks: [{ id: "c1", balanceUsd: 1.2, checkedAt: "2026-12-20T10:00:00.000Z" }] });
    render(withClient(<AdminAiSpend />));

    expect(await screen.findByText(/queda menos de 1 USD/i)).toBeInTheDocument();
    expect(screen.getByText(/0,90/)).toBeInTheDocument();
    const writer = screen.getByText("Escribir ideas").closest("tr")!;
    expect(within(writer).getByText("2")).toBeInTheDocument();
    expect(screen.getByText("Sugerencias del diario")).toBeInTheDocument();
  });

  it("sin saldo apuntado lo pide, y apuntarlo envía el importe (con coma decimal)", async () => {
    const fetchMock = stubFetch({ month: { ...MONTH, calls: 0, totalUsd: 0, byLabel: [] }, checks: [] });
    render(withClient(<AdminAiSpend />));

    expect(await screen.findByText(/apunta el saldo/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/saldo en la consola/i), { target: { value: "4,83" } });
    fireEvent.click(screen.getByRole("button", { name: /^apuntar$/i }));

    await waitFor(() => expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(true));
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === "POST")!;
    expect(post[0]).toBe("/api/admin/ai-spend");
    expect(JSON.parse(post[1]!.body as string)).toEqual({ balanceUsd: 4.83 });
  });
});
