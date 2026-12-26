// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useRelationshipChoice } from "@modules/relationship/ui/relationshipQueries";
import { withClient } from "../../../helpers/queryClient";

describe("useRelationshipChoice: elegir nada más entrar", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("lo elegido antes de saber si Pareja está activa se ve al momento, nunca vacío, y se guarda al confirmarlo", async () => {
    const fetchMock = vi.fn((_url: string, init?: RequestInit) => Promise.resolve({ ok: true, json: async () => (init?.method === "POST" ? {} : null) }));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useRelationshipChoice(true), { wrapper: ({ children }: { children: ReactNode }) => withClient(<>{children}</>) });
    await waitFor(() => expect(result.current.loading).toBe(false));
    const seen: unknown[] = [];

    let confirm!: (active: boolean) => void;
    let saving!: Promise<string>;
    act(() => {
      saving = result.current.choose({ status: "partnered" }, new Promise((resolve) => (confirm = resolve)));
    });
    expect(result.current.choice).toEqual({ status: "partnered" });

    let outcome = "";
    await act(async () => {
      confirm(true);
      seen.push(result.current.choice);
      outcome = await saving;
      seen.push(result.current.choice);
    });

    // Guardada de verdad: la sección enseña su confirmación aunque al pulsar no se supiera aún.
    expect(outcome).toBe("saved");

    expect(seen).not.toContain(null);
    expect(result.current.choice).toEqual({ status: "partnered" });
    expect(fetchMock).toHaveBeenCalledWith("/api/agenda/relationship", expect.objectContaining({ method: "POST", body: JSON.stringify({ status: "partnered" }) }));
  });

  it("con Pareja sin activar se queda solo en la pantalla, y lo dice: así no sale «Guardado»", async () => {
    const fetchMock = vi.fn((_url: string, init?: RequestInit) => Promise.resolve({ ok: true, json: async () => (init?.method === "POST" ? {} : null) }));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useRelationshipChoice(true), { wrapper: ({ children }: { children: ReactNode }) => withClient(<>{children}</>) });
    await waitFor(() => expect(result.current.loading).toBe(false));

    let outcome = "";
    await act(async () => {
      outcome = await result.current.choose({ status: "single" }, false);
    });

    expect(outcome).toBe("local");
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
  });
});
