// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { withClient } from "../../../helpers/queryClient";
import { AdminLandings } from "@modules/admin/ui/AdminLandings";

const LABELS = [{ catalogId: "k-soc", key: "vidaSocial", translations: { es: { name: "Vida social", description: "d" } } }];

describe("AdminLandings (ADM-05)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("sube una imagen directamente al almacén, la usa en la página y se puede volver al vídeo de la app", async () => {
    const calls: { url: string; init?: RequestInit }[] = [];
    vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
      calls.push({ url, init });
      const body = typeof init?.body === "string" ? JSON.parse(init.body) : undefined;
      const data = init?.method === "POST" ? { path: "vidaSocial/a.webp", uploadUrl: "https://files.test/subir" } : init?.method === "PATCH" ? { categoryKey: "vidaSocial", phrases: {}, ...(body.mediaPath ? { media: { kind: "image", url: "https://files.test/a.webp" } } : {}) } : url === "/api/categories/translations" ? LABELS : [];
      return Promise.resolve({ ok: true, status: 200, json: async () => data });
    });
    render(withClient(<AdminLandings />));

    const block = await screen.findByRole("region", { name: /vídeo o imagen/i });
    expect(block.querySelector("video")).toBeInTheDocument();
    const file = new File(["x"], "a.webp", { type: "image/webp" });
    fireEvent.change(within(block).getByLabelText(/subir vídeo o imagen/i, { selector: "input" }), { target: { files: [file] } });

    expect(await screen.findByText(/guardado/i)).toBeInTheDocument();
    expect(block.querySelector("img")).toHaveAttribute("src", "https://files.test/a.webp");
    expect(calls.find((call) => call.init?.method === "PUT")).toMatchObject({ url: "https://files.test/subir", init: { body: file } });

    fireEvent.click(within(block).getByRole("button", { name: /volver al de la app/i }));
    await vi.waitFor(() => expect(block.querySelector("video")).toBeInTheDocument());
    expect(JSON.parse(calls.findLast((call) => call.init?.method === "PATCH")!.init!.body as string)).toEqual({ categoryKey: "vidaSocial", mediaPath: null });
  });
});
