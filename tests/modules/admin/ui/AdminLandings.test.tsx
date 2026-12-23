// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { withClient } from "../../../helpers/queryClient";
import { AdminLandings } from "@modules/admin/ui/AdminLandings";

// jsdom no tiene lienzo: el recorte se prueba en el E2E, con un navegador.
vi.mock("@modules/admin/ui/heroImages", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@modules/admin/ui/heroImages")>()),
  cropHeroImages: async () => ({ desktop: new Blob(["grande"], { type: "image/webp" }), mobile: new Blob(["móvil"], { type: "image/webp" }) }),
}));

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
    // Los vídeos y podcasts de la página, aquí mismo (antes, en su propia pestaña).
    expect(screen.getByRole("region", { name: "Vídeos y podcasts" })).toBeInTheDocument();
    const file = new File(["x"], "a.webp", { type: "image/webp" });
    fireEvent.change(within(block).getByLabelText(/subir vídeo o imagen/i, { selector: "input" }), { target: { files: [file] } });

    expect(await screen.findByText(/guardado/i)).toBeInTheDocument();
    expect(block.querySelector("img")).toHaveAttribute("src", "https://files.test/a.webp");
    expect(calls.find((call) => call.init?.method === "PUT")).toMatchObject({ url: "https://files.test/subir", init: { body: file } });

    fireEvent.click(within(block).getByRole("button", { name: /volver al de la app/i }));
    await vi.waitFor(() => expect(block.querySelector("video")).toBeInTheDocument());
    expect(JSON.parse(calls.findLast((call) => call.init?.method === "PATCH")!.init!.body as string)).toEqual({ categoryKey: "vidaSocial", mediaPath: null });
  });

  it("publica la página de una categoría creada: prompt, imagen revisada en dos tamaños e icono (ADM-06)", async () => {
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:vista", revokeObjectURL: () => {} }));
    const writeText = vi.fn<(text: string) => Promise<void>>(async () => {});
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    const open = vi.fn();
    vi.stubGlobal("open", open);
    const uploads: string[] = [];
    let saved: unknown;
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (init?.method === "PUT") uploads.push(url);
      if (init?.method === "PATCH") saved = JSON.parse(init.body as string);
      const prepared = { path: `k-new/${uploads.length}.webp`, uploadUrl: `https://files.test/subir/${uploads.length}` };
      const page = { hero: { desktop: "https://files.test/0.webp", mobile: "https://files.test/1.webp" }, icon: "music" };
      const data = init?.method === "POST" ? prepared : init?.method === "PATCH" ? { categoryKey: "k-new", page, phrases: {} } : url === "/api/categories/translations" ? [...LABELS, { catalogId: "k-new", translations: { es: { name: "Creatividad", description: "Arte y hobbies." } } }] : [];
      return { ok: true, status: 200, json: async () => data };
    });
    render(withClient(<AdminLandings initialCategoryKey="k-new" />));

    const header = await screen.findByRole("region", { name: /cabecera e icono/i });
    // Sin página, no hay dónde poner el bloque a todo lo ancho; los vídeos y podcasts sí se preparan ya (se ven al publicarla).
    expect(screen.queryByRole("region", { name: /vídeo o imagen/i })).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Vídeos y podcasts" })).toBeInTheDocument();
    fireEvent.click(within(header).getByRole("button", { name: /copiar el prompt/i }));
    await vi.waitFor(() => expect(open).toHaveBeenCalledWith("https://chatgpt.com/", "_blank", "noopener"));
    expect(writeText.mock.calls[0][0]).toContain("«Creatividad»");

    fireEvent.change(within(header).getByLabelText(/elegir la imagen/i, { selector: "input" }), { target: { files: [new File(["x"], "a.png", { type: "image/png" })] } });
    fireEvent.click(await within(header).findByRole("radio", { name: "Música" }));
    const publish = within(header).getByRole("button", { name: /publicar la página/i });
    expect(publish).toBeDisabled();
    fireEvent.click(within(header).getByRole("checkbox", { name: /he revisado/i }));
    fireEvent.click(publish);

    expect(await screen.findByRole("region", { name: /vídeo o imagen/i })).toBeInTheDocument();
    expect(uploads).toHaveLength(2);
    expect(saved).toEqual({ categoryKey: "k-new", page: { heroPath: "k-new/0.webp", heroMobilePath: "k-new/1.webp", icon: "music" } });
  });
});
