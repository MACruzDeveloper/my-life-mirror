// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import { CategoryPage } from "@modules/categories/ui/CategoryPage";
import { createTestClient, withClient } from "../../../helpers/queryClient";

// El mapa (Leaflet) no funciona en jsdom: se sustituye por un doble que cuenta los países pintados y deja pulsar uno.
vi.mock("@modules/agenda/ui/trips/TripsMap", () => ({
  TripsMap: ({ trips, onCountryClick }: { trips: { countryCode: string }[]; onCountryClick: (code: string) => void }) => (
    <div>
      <span>{new Set(trips.map((trip) => trip.countryCode)).size} países pintados</span>
      <button type="button" onClick={() => onCountryClick("JP")}>
        pulsar Japón en el mapa
      </button>
    </div>
  ),
}));

// La canción propia se guarda en IndexedDB, que jsdom no tiene.
const songs = vi.hoisted(() => new Map<string, File>());
vi.mock("@modules/categories/ui/ownSongStore", () => ({
  readOwnSong: async (_email: string, key: string) => songs.get(key) ?? null,
  saveOwnSong: async (_email: string, key: string, file: File) => void songs.set(key, file),
  deleteOwnSong: async (_email: string, key: string) => void songs.delete(key),
}));

const LABELS = [
  { catalogId: "k-ave", key: "aventura", translations: { es: { name: "Aventura", description: "Nuevas experiencias y retos." } } },
  { catalogId: "k-dep", key: "deporte", translations: { es: { name: "Deporte", description: "Actividad física." } } },
  { catalogId: "k-esp", key: "espiritualidad", translations: { es: { name: "Espiritualidad", description: "Creencias y práctica espiritual." } } },
  { catalogId: "k-par", key: "pareja", aiExcluded: true, translations: { es: { name: "Pareja", description: "Tu relación de pareja." } } },
  { catalogId: "k-soc", key: "vidaSocial", translations: { es: { name: "Vida social", description: "Amistades." } } },
  { catalogId: "k-sal", key: "salud", translations: { es: { name: "Salud", description: "Cómo te encuentras." } } },
];
const CATEGORIES = [
  { id: "c-ave", catalogId: "k-ave", name: "Aventura", status: "active" },
  { id: "c-dep", catalogId: "k-dep", name: "Deporte", status: "inactive" },
  { id: "c-esp", catalogId: "k-esp", name: "Espiritualidad", status: "inactive", isSensitiveData: true },
  { id: "c-par", catalogId: "k-par", name: "Pareja", status: "active", isSensitiveData: true },
  { id: "c-soc", catalogId: "k-soc", name: "Vida social", status: "active", experienceTags: ["vidaSocial.quedarEnPersona"], difficultyTags: ["darElPrimerPaso"] },
  { id: "c-sal", catalogId: "k-sal", name: "Salud", status: "inactive", isSensitiveData: true },
];

/** Tres vídeos de ejemplo de Deporte, en inglés (ADM-04: vienen de la API). */
const SPORT_VIDEOS = ["AAAAAAAAAAA", "BBBBBBBBBBB", "CCCCCCCCCCC"].map((youtubeId, index) => ({ id: `v${index}`, kind: "video", categoryKey: "deporte", locale: "en", youtubeId, title: `Talk ${index}` }));
const SPORT_PODCAST = { id: "p0", kind: "podcast", categoryKey: "deporte", locale: "es", youtubeId: "PPPPPPPPPPP", title: "Correr a los 60", minutes: 75 };

function stubApi({ trips = [] as unknown[], latest = [] as unknown[], diary = [] as unknown[], milestones = {} as Record<string, unknown[]>, shared = {} as Record<string, unknown[]> } = {}) {
  const fetchMock = vi.fn((url: string, init?: RequestInit) => {
    if (init?.method === "POST") return Promise.resolve({ ok: true, status: 201, json: async () => ({ id: "t-nuevo", ...JSON.parse(init.body as string) }) });
    if (init?.method === "DELETE") return Promise.resolve({ ok: true, json: async () => ({ deleted: true }) });
    const data: Record<string, unknown> = { "/api/categories/translations": LABELS, "/api/categories": CATEGORIES, "/api/agenda/trips": trips, "/api/assessments": latest, "/api/categories/diary": diary, "/api/categories/videos?category=deporte&locale=es": [...SPORT_VIDEOS, SPORT_PODCAST], ...Object.fromEntries(Object.entries(milestones).map(([key, list]) => [`/api/agenda/milestones?category=${key}`, list])), ...Object.fromEntries(Object.entries(shared).map(([categoryId, list]) => [`/api/categories/shared?categoryId=${categoryId}&locale=es`, list])) };
    return Promise.resolve({ ok: true, json: async () => data[url] ?? [] });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderPage(key: string, client = createTestClient()) {
  return render(
    withClient(
      <MemoryRouter initialEntries={[`/categorias/${key}`]}>
        <Routes>
          <Route path="/categorias/:key" element={<CategoryPage />} />
        </Routes>
      </MemoryRouter>,
      client,
    ),
  );
}

// Los dos tests que abren las listas de países (236) y de años (129) son lentos con la cobertura activa: más margen.
describe("CategoryPage: Aventura (RF-49)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("enseña la descripción, la última nota, las experiencias del diario y los viajes", async () => {
    stubApi({
      latest: [{ categoryId: "c-ave", categoryName: "Aventura", catalogId: "k-ave", score: 7, recordedAt: "2026-10-01T10:00:00Z" }],
      diary: [
        { id: "x1", categoryId: "c-ave", text: "Subí a una montaña por primera vez", createdAt: "2026-09-10T10:00:00Z" },
        { id: "x2", categoryId: "otra", text: "No es de Aventura", createdAt: "2026-09-11T10:00:00Z" },
      ],
      trips: [
        { id: "t1", countryCode: "PT", year: 2015, month: 6 },
        { id: "t2", countryCode: "PT", year: 2012 },
      ],
    });

    renderPage("aventura");

    expect(await screen.findByRole("heading", { level: 1, name: "Aventura" })).toBeInTheDocument();
    expect(screen.getByText("Nuevas experiencias y retos.")).toBeInTheDocument();
    // Solo el número, grande, junto al título de la sección.
    const scoreSection = await screen.findByRole("region", { name: /tu nota ahora/i });
    expect(await within(scoreSection).findByText("7")).toBeInTheDocument();
    expect(within(scoreSection).queryByText(/medio|bajo|bueno/i)).not.toBeInTheDocument();
    expect(await screen.findByText("Subí a una montaña por primera vez")).toBeInTheDocument();
    expect(screen.queryByText("No es de Aventura")).not.toBeInTheDocument();
    const trips = await screen.findByRole("region", { name: /tus viajes/i });
    const items = within(trips).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Portugal");
    expect(items[0]).toHaveTextContent(/junio de 2015/);
    expect(items[1]).toHaveTextContent("2012");
    expect(await within(trips).findByText("1 países pintados")).toBeInTheDocument();
  });

  it("sin nota todavía, invita a puntuarla", async () => {
    stubApi();
    renderPage("aventura");

    expect(await screen.findByRole("link", { name: /puntuar aventura/i })).toHaveAttribute("href", "/perfil/entrevista");
  });

  it("añade un viaje eligiendo país (de la lista, con búsqueda), año y mes opcional, sin volver a pedir la lista; no cambia ninguna nota", { timeout: 20_000 }, async () => {
    const fetchMock = stubApi();
    renderPage("aventura");
    const trips = await screen.findByRole("region", { name: /tus viajes/i });
    expect(within(trips).getByText(/no cambian tu nota/i)).toBeInTheDocument();

    fireEvent.change(within(trips).getByRole("combobox", { name: /país/i }), { target: { value: "myan" } });
    fireEvent.click(await screen.findByRole("option", { name: /myanmar/i }));
    fireEvent.mouseDown(within(trips).getByRole("combobox", { name: /^año/i }));
    fireEvent.click(screen.getByRole("option", { name: "2015" }));
    fireEvent.click(within(trips).getByRole("button", { name: /añadir viaje/i }));

    expect(await within(trips).findByText(/myanmar/i, { selector: "li *" })).toBeInTheDocument();
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === "POST")!;
    expect(post[0]).toBe("/api/agenda/trips");
    expect(JSON.parse(post[1]!.body as string)).toEqual({ countryCode: "MM", year: 2015 });
    expect(fetchMock.mock.calls.filter(([url, init]) => url === "/api/agenda/trips" && !init?.method)).toHaveLength(1);
    expect(fetchMock.mock.calls.some(([url, init]) => url.startsWith("/api/assessments") && init?.method === "POST")).toBe(false);
  });

  it("con mes, lo envía; y pulsar un país en el mapa lo elige en el formulario", { timeout: 20_000 }, async () => {
    const fetchMock = stubApi();
    renderPage("aventura");
    const trips = await screen.findByRole("region", { name: /tus viajes/i });

    fireEvent.click(await within(trips).findByRole("button", { name: /pulsar japón/i }));
    expect(within(trips).getByRole("combobox", { name: /país/i })).toHaveValue("Japón");
    fireEvent.mouseDown(within(trips).getByRole("combobox", { name: /^año/i }));
    fireEvent.click(screen.getByRole("option", { name: "2027" }));
    fireEvent.mouseDown(within(trips).getByRole("combobox", { name: /mes/i }));
    fireEvent.click(screen.getByRole("option", { name: "marzo" }));
    fireEvent.click(within(trips).getByRole("button", { name: /añadir viaje/i }));

    await waitFor(() => expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(true));
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === "POST")!;
    expect(JSON.parse(post[1]!.body as string)).toEqual({ countryCode: "JP", year: 2027, month: 3 });
  });

  it("borra un viaje", async () => {
    const fetchMock = stubApi({ trips: [{ id: "t1", countryCode: "PT", year: 2015, month: 6 }] });
    renderPage("aventura");

    fireEvent.click(await screen.findByRole("button", { name: /borrar.*portugal/i }));

    await waitFor(() => expect(screen.getByText(/todavía no has añadido ningún viaje/i)).toBeInTheDocument());
    expect(fetchMock.mock.calls.find(([, init]) => init?.method === "DELETE")![0]).toBe("/api/agenda/trips?id=t1");
  });

  it("se vuelve a Categorías desde arriba (sobre la imagen) y desde el final de la página", async () => {
    stubApi();
    renderPage("aventura");

    const hero = await screen.findByTestId("category-hero");
    expect(within(hero).getByRole("link", { name: /categorías/i })).toHaveAttribute("href", "/categorias");
    expect(screen.getByRole("link", { name: /ver todas las categorías/i })).toHaveAttribute("href", "/categorias");
  });

  it("una categoría sin página lo dice y enlaza a Categorías", async () => {
    stubApi();
    renderPage("no-existe");

    expect(await screen.findByText(/todavía no tiene página/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ver todas las categorías/i })).toHaveAttribute("href", "/categorias");
  });
});

describe("CategoryPage: hitos en Aventura y Deporte (RF-49)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("Deporte tiene su página: descripción, nota y sus hitos, del más reciente al más antiguo; sin viajes", async () => {
    stubApi({
      milestones: {
        deporte: [
          { id: "m1", categoryKey: "deporte", title: "Media maratón de Valencia", year: 2024, month: 11 },
          { id: "m2", categoryKey: "deporte", title: "Primer 10K", year: 2019 },
        ],
      },
    });
    renderPage("deporte");

    expect(await screen.findByRole("heading", { level: 1, name: "Deporte" })).toBeInTheDocument();
    // La cabecera, con su imagen detrás del título (decorativa: sin texto alternativo).
    const hero = screen.getByTestId("category-hero");
    expect(within(hero).getByRole("heading", { level: 1 })).toHaveTextContent("Deporte");
    expect(hero.querySelector("img")).toHaveAttribute("alt", "");
    const milestones = await screen.findByRole("region", { name: /carreras, competiciones y marcas/i });
    const items = await within(milestones).findAllByRole("listitem");
    expect(items[0]).toHaveTextContent(/Media maratón de Valencia[\s\S]*noviembre de 2024/);
    expect(items[1]).toHaveTextContent(/Primer 10K[\s\S]*2019/);
    expect(within(milestones).getByText(/no cambian tu nota/i)).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /tus viajes/i })).not.toBeInTheDocument();
  });

  it("Aventura enseña sus retos superados, pedidos para Aventura", async () => {
    const fetchMock = stubApi({ milestones: { aventura: [{ id: "m3", categoryKey: "aventura", title: "Camino de Santiago", year: 2018 }] } });
    renderPage("aventura");

    const milestones = await screen.findByRole("region", { name: /retos superados/i });
    expect(await within(milestones).findByText("Camino de Santiago")).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([url]) => url === "/api/agenda/milestones?category=aventura")).toBe(true);
  });

  it("añade un hito con título, año y mes, sin volver a pedir la lista; no cambia ninguna nota", { timeout: 20_000 }, async () => {
    const fetchMock = stubApi();
    renderPage("deporte");
    const milestones = await screen.findByRole("region", { name: /carreras, competiciones y marcas/i });
    await within(milestones).findByText(/todavía no has añadido ningún hito/i);

    fireEvent.change(within(milestones).getByRole("textbox", { name: /qué conseguiste/i }), { target: { value: "Media maratón de Valencia" } });
    fireEvent.mouseDown(within(milestones).getByRole("combobox", { name: /^año/i }));
    fireEvent.click(screen.getByRole("option", { name: "2024" }));
    fireEvent.mouseDown(within(milestones).getByRole("combobox", { name: /mes/i }));
    fireEvent.click(screen.getByRole("option", { name: "noviembre" }));
    fireEvent.click(within(milestones).getByRole("button", { name: /añadir hito/i }));

    expect(await within(milestones).findByText("Media maratón de Valencia")).toBeInTheDocument();
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === "POST")!;
    expect(post[0]).toBe("/api/agenda/milestones");
    expect(JSON.parse(post[1]!.body as string)).toEqual({ categoryKey: "deporte", title: "Media maratón de Valencia", year: 2024, month: 11 });
    expect(fetchMock.mock.calls.filter(([url, init]) => url === "/api/agenda/milestones?category=deporte" && !init?.method)).toHaveLength(1);
    expect(fetchMock.mock.calls.some(([url, init]) => url.startsWith("/api/assessments") && init?.method === "POST")).toBe(false);
  });

  it("borra un hito", async () => {
    const fetchMock = stubApi({ milestones: { deporte: [{ id: "m1", categoryKey: "deporte", title: "Primer 10K", year: 2019 }] } });
    renderPage("deporte");

    fireEvent.click(await screen.findByRole("button", { name: /borrar.*primer 10k/i }));

    await waitFor(() => expect(screen.getByText(/todavía no has añadido ningún hito/i)).toBeInTheDocument());
    expect(fetchMock.mock.calls.find(([, init]) => init?.method === "DELETE")![0]).toBe("/api/agenda/milestones?id=m1");
  });
});

describe("CategoryPage: vídeos y comunidad (RF-49)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("tres vídeos de inspiración: al principio solo la miniatura; al pulsar, el reproductor sin cookies de YouTube", async () => {
    stubApi();
    renderPage("deporte");

    const videos = await screen.findByRole("region", { name: /para inspirarte/i });
    const play = within(videos).getAllByRole("button", { name: /reproducir/i });
    expect(play).toHaveLength(3);
    expect(videos.querySelector("iframe")).toBeNull();
    // Cada uno, con el icono de YouTube.
    expect(videos.querySelectorAll("[data-testid='YouTubeIcon']")).toHaveLength(3);

    fireEvent.click(play[0]);

    const player = videos.querySelector("iframe")!;
    expect(player.getAttribute("src")).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/[A-Za-z0-9_-]{11}\?autoplay=1$/);
    expect(player).toHaveAttribute("title");

    // Los podcasts, en su propio bloque y con su duración.
    const podcasts = screen.getByRole("region", { name: /podcasts/i });
    expect(within(podcasts).getAllByRole("listitem")).toHaveLength(1);
    expect(podcasts).toHaveTextContent(/Correr a los 60[\s\S]*1 h 15 min/);
  });

  it("'De la comunidad': lo que comparten otras personas en esta categoría, con su aviso y la opción de reportar", async () => {
    const fetchMock = stubApi({ shared: { "c-dep": [{ id: "s1", text: "Correr con amigos los domingos me cambió la semana." }] } });
    renderPage("deporte");

    const community = await screen.findByRole("region", { name: /de la comunidad/i });
    expect(await within(community).findByText(/correr con amigos los domingos/i)).toBeInTheDocument();
    expect(within(community).getByText(/no son consejo profesional|no sustituyen/i)).toBeInTheDocument();

    fireEvent.click(within(community).getByRole("button", { name: /reportar/i }));

    await waitFor(() => expect(within(community).queryByText(/correr con amigos los domingos/i)).not.toBeInTheDocument());
    const report = fetchMock.mock.calls.find(([url, init]) => url === "/api/categories/shared" && init?.method === "POST")!;
    expect(JSON.parse(report[1]!.body as string)).toEqual({ id: "s1" });
  });

  it("si nadie ha compartido nada todavía, lo dice", async () => {
    stubApi();
    renderPage("deporte");

    const community = await screen.findByRole("region", { name: /de la comunidad/i });
    expect(await within(community).findByText(/todavía nadie ha compartido/i)).toBeInTheDocument();
  });
});

describe("CategoryPage: muchas experiencias", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("la tarjeta enseña las dos más recientes y 'Ver todas' despliega el resto", async () => {
    stubApi({ diary: [1, 2, 3, 4].map((day) => ({ id: `x${day}`, categoryId: "c-ave", text: `Experiencia ${day}`, createdAt: `2026-09-0${day}T10:00:00Z` })) });
    renderPage("aventura");

    const card = await screen.findByRole("region", { name: /tus experiencias/i });
    expect(await within(card).findByText("Experiencia 4")).toBeInTheDocument();
    expect(within(card).getByText("Experiencia 3")).toBeInTheDocument();
    expect(within(card).queryByText("Experiencia 2")).not.toBeInTheDocument();

    fireEvent.click(within(card).getByRole("button", { name: /ver todas \(4\)/i }));

    expect(within(card).getByText("Experiencia 1")).toBeInTheDocument();
    expect(within(card).getByRole("button", { name: /ver menos/i })).toHaveAttribute("aria-expanded", "true");
  });
});

describe("CategoryPage: Espiritualidad", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("tiene su página, con su imagen; sin hitos y, al ser sensible, sin 'De la comunidad' (sus experiencias no se comparten)", async () => {
    stubApi();
    renderPage("espiritualidad");

    const hero = await screen.findByTestId("category-hero");
    expect(within(hero).getByRole("heading", { level: 1 })).toHaveTextContent("Espiritualidad");
    await screen.findByRole("region", { name: /tus experiencias/i });
    expect(screen.queryByRole("region", { name: /carreras|retos/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /de la comunidad/i })).not.toBeInTheDocument();
  });

  it("Deporte lleva al pie el disclaimer (su imagen recuerda a marcas, sin logotipos), y Espiritualidad no", async () => {
    stubApi();
    const { unmount } = renderPage("deporte");

    await screen.findByTestId("category-hero");
    expect(screen.getByRole("heading", { name: /disclaimer/i })).toBeInTheDocument();
    unmount();

    renderPage("espiritualidad");
    await screen.findByTestId("category-hero");
    expect(screen.queryByRole("heading", { name: /disclaimer/i })).not.toBeInTheDocument();
  });
});

describe("CategoryPage: las demás categorías (RF-49)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("una de las páginas nuevas (Salud) tiene su imagen de cabecera, dice que está generada con IA y, al ser sensible, no tiene 'De la comunidad'", async () => {
    stubApi();
    renderPage("salud");

    const hero = await screen.findByTestId("category-hero");
    expect(within(hero).getByRole("heading", { level: 1 })).toHaveTextContent("Salud");
    expect(within(hero).getByText("Cómo te encuentras.")).toBeInTheDocument();
    expect(hero.querySelector("img")).toBeInTheDocument();
    expect(within(hero).getByText(/imagen generada con ia/i)).toBeInTheDocument();
    await screen.findByRole("region", { name: /tus experiencias/i });
    expect(screen.queryByRole("region", { name: /de la comunidad/i })).not.toBeInTheDocument();
  });

  it("mientras cargan las categorías de la persona no enseña 'De la comunidad' (podría ser sensible)", async () => {
    const fetchMock = stubApi();
    const answer = fetchMock.getMockImplementation()!;
    fetchMock.mockImplementation((url: string, init?: RequestInit) => (url === "/api/categories" ? new Promise(() => {}) : answer(url, init)));
    renderPage("salud");

    await screen.findByTestId("category-hero");
    await screen.findByRole("region", { name: /tus experiencias/i });
    expect(screen.queryByRole("region", { name: /de la comunidad/i })).not.toBeInTheDocument();
  });

  it("una categoría con imagen sigue diciendo que está generada con IA", async () => {
    stubApi();
    renderPage("aventura");

    const hero = await screen.findByTestId("category-hero");
    expect(hero.querySelector("img")).toBeInTheDocument();
    expect(within(hero).getByText(/imagen generada con ia/i)).toBeInTheDocument();
  });

  it.each(["pareja", "salud"])("%s no tiene 'De la comunidad': en ella no se puede compartir (RF-43)", async (key) => {
    stubApi();
    renderPage(key);

    await screen.findByTestId("category-hero");
    await screen.findByRole("region", { name: /tus experiencias/i });
    expect(screen.queryByRole("region", { name: /de la comunidad/i })).not.toBeInTheDocument();
  });
});

describe("CategoryPage: Vida social, la página completa (RF-49)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("una idea para el fin de semana se apunta en el calendario y sale en los próximos planes, sin las que chocan con lo que le cuesta", async () => {
    const fetchMock = stubApi();
    renderPage("vidaSocial");

    const help = await screen.findByRole("region", { name: /lo que te ayuda/i });
    expect(await within(help).findByText("Quedar en persona")).toBeInTheDocument();
    expect(within(help).getByText("Dar el primer paso con otras personas")).toBeInTheDocument();

    const ideas = screen.getByRole("region", { name: /una idea para/i });
    // Hoy, con "dar el primer paso" marcado, quedan dos ideas; el fin de semana, solo una: no hay otra que enseñar.
    expect(within(ideas).getByRole("button", { name: /otra idea/i })).toBeInTheDocument();
    fireEvent.click(within(ideas).getByRole("button", { name: /el fin de semana/i }));
    expect(within(ideas).queryByRole("button", { name: /otra idea/i })).not.toBeInTheDocument();
    const add = within(ideas).getByRole("button", { name: /apuntar en mi calendario/i });
    await waitFor(() => expect(add).toBeEnabled());
    fireEvent.click(add);

    const plans = within(ideas).getByRole("region", { name: /próximos planes/i });
    expect(await within(plans).findByRole("listitem")).toBeInTheDocument();
    const post = fetchMock.mock.calls.find(([url, init]) => url === "/api/agenda/events" && init?.method === "POST")!;
    expect(JSON.parse(post[1]!.body as string)).toMatchObject({ categoryIds: ["c-soc"] });
  });

  it("la canción: un botón en la imagen; al pulsarlo sale la barra, con el lápiz para poner un archivo propio (que no se envía) o volver a la de la app", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockReturnValue(undefined);
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:propia", revokeObjectURL: () => {} }));
    const fetchMock = stubApi();
    const { container } = renderPage("vidaSocial");

    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
    fireEvent.click(await screen.findByRole("button", { name: /escuchar la canción/i }));
    expect(screen.getByRole("slider", { name: /posición/i })).toBeInTheDocument();
    const appSong = container.querySelector("audio")!.getAttribute("src");

    fireEvent.click(screen.getByRole("button", { name: /cambiar la canción/i }));
    const input = screen.getByLabelText(/elegir un archivo/i, { selector: "input" });
    fireEvent.change(input, { target: { files: [new File(["x"], "foto.png", { type: "image/png" })] } });
    expect(await screen.findByRole("alert")).toHaveTextContent(/no es de audio/i);
    fireEvent.change(input, { target: { files: [new File(["x"], "happy.mp3", { type: "audio/mpeg" })] } });
    await waitFor(() => expect(container.querySelector("audio")).toHaveAttribute("src", "blob:propia"));
    expect(fetchMock.mock.calls.every(([, init]) => !init?.method)).toBe(true);

    fireEvent.click(await screen.findByRole("button", { name: /escuchar la canción/i }));
    fireEvent.click(screen.getByRole("button", { name: /cambiar la canción/i }));
    expect(screen.getByText(/happy\.mp3/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /volver a la de la app/i }));
    await waitFor(() => expect(container.querySelector("audio")).toHaveAttribute("src", appSong));
  });

  it("lo que cambia administración sustituye a lo de la app: una imagen en lugar del vídeo, su frase y su canción", async () => {
    const base = stubApi();
    const landing = { categoryKey: "vidaSocial", media: { kind: "image", url: "https://files.test/a.webp" }, songUrl: "https://files.test/b.mp3", phrases: { es: "Quedar sienta bien" } };
    vi.stubGlobal("fetch", (url: string, init?: RequestInit) => (url.startsWith("/api/categories/landing") ? Promise.resolve({ ok: true, status: 200, json: async () => landing }) : base(url, init)));
    const { container } = renderPage("vidaSocial");

    expect(await screen.findByText("Quedar sienta bien")).toBeInTheDocument();
    expect(container.querySelector("img[src='https://files.test/a.webp']")).toBeInTheDocument();
    expect(container.querySelector("video")).toBeNull();
    await waitFor(() => expect(container.querySelector("audio")).toHaveAttribute("src", "https://files.test/b.mp3"));
  });

  it("contactos: «Hemos quedado» se puede deshacer y «Poner fecha» lo apunta en el calendario; los sitios y planes van con lo que ayuda", async () => {
    let marta: Record<string, unknown> = { id: "f1", kind: "person", categoryKey: "vidaSocial", name: "Marta", everyDays: 30, lastMetOn: "2026-01-10", addedOn: "2026-01-01" };
    const base = stubApi();
    vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
      if (url !== "/api/agenda/favorites") return base(url, init);
      if (init?.method === "PATCH") marta = { ...marta, lastMetOn: JSON.parse(init.body as string).lastMetOn };
      return Promise.resolve({ ok: true, status: 200, json: async () => (init?.method === "PATCH" ? marta : [marta, { id: "f2", kind: "place", categoryKey: "vidaSocial", name: "El café", addedOn: "2026-01-01" }, { id: "f3", kind: "place", categoryKey: "espiritualidad", name: "El mirador", addedOn: "2026-01-01" }]) });
    });
    renderPage("vidaSocial");

    const contacts = await screen.findByRole("region", { name: /contactos/i });
    expect(await within(contacts).findByText(/cada mes · os visteis el 10 de enero.*quizá os apetezca veros pronto/i)).toBeInTheDocument();
    expect(within(contacts).queryByText("El café")).not.toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: /lo que te ayuda/i })).getByText("El café")).toBeInTheDocument();
    expect(screen.queryByText("El mirador")).not.toBeInTheDocument();

    fireEvent.click(within(contacts).getByRole("button", { name: /hemos quedado: marta/i }));
    expect(await within(contacts).findByText(/os habéis visto hoy$/i)).toBeInTheDocument();
    fireEvent.click(await within(contacts).findByRole("button", { name: /deshacer/i }));
    expect(await within(contacts).findByText(/os visteis el 10 de enero/i)).toBeInTheDocument();

    fireEvent.click(within(contacts).getByRole("button", { name: /poner fecha: marta/i }));
    fireEvent.click(await within(contacts).findByRole("button", { name: /^apuntar$/i }));
    expect(await within(contacts).findByText(/cada mes.*planeado para el/i)).toBeInTheDocument();
    const post = base.mock.calls.find(([url, init]) => url === "/api/agenda/events" && init?.method === "POST")!;
    expect(JSON.parse(post[1]!.body as string)).toMatchObject({ title: "Quedar con Marta", categoryIds: ["c-soc"] });
  });
});

describe("CategoryPage: Espiritualidad, la página completa (RF-49)", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  /** Espiritualidad activa y sus favoritos, guardados como lo haría el servidor. */
  function stubSpirituality(status: "active" | "inactive") {
    const base = stubApi();
    let favorites: Record<string, unknown>[] = [];
    const fetchMock = vi.fn((url: string, init?: RequestInit) => {
      if (url === "/api/categories") return Promise.resolve({ ok: true, json: async () => CATEGORIES.map((category) => (category.id === "c-esp" ? { ...category, status } : category)) });
      if (url !== "/api/agenda/favorites") return base(url, init);
      const body = init?.body ? JSON.parse(init.body as string) : {};
      if (init?.method === "POST") favorites = [...favorites, { id: `f${favorites.length}`, addedOn: "2026-12-14", ...body }];
      if (init?.method === "PATCH") favorites = favorites.map((favorite) => (favorite.id === body.id ? { ...favorite, lastMetOn: body.lastMetOn ?? undefined } : favorite));
      const saved = init?.method === "POST" ? favorites.at(-1) : favorites.find((favorite) => favorite.id === body.id);
      return Promise.resolve({ ok: true, json: async () => (init?.method ? saved : favorites) });
    });
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
  }

  it("sin activarla no guarda momentos ni sitios: invita a activarla. Meditar y explorar, sí se puede", async () => {
    stubSpirituality("inactive");
    renderPage("espiritualidad");

    const moments = await screen.findByRole("region", { name: /tus momentos de calma/i });
    expect(await within(moments).findByRole("link", { name: /activar/i })).toHaveAttribute("href", "/categorias");
    expect(screen.queryByRole("button", { name: /^añadir$/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /empezar/i })).toBeInTheDocument();

    const explore = screen.getByRole("region", { name: /para explorar/i });
    fireEvent.click(within(explore).getByRole("button", { name: /reiki/i }));
    expect(within(explore).getAllByText(/no sustituye a un médico ni a un psicólogo/i)[0]).toBeInTheDocument();
  });

  it("al terminar el tiempo elegido avisa, y se puede apuntar en los momentos de calma, donde sale hecho hoy", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockReturnValue(undefined);
    const fetchMock = stubSpirituality("active");
    renderPage("espiritualidad");
    const meditate = await screen.findByRole("region", { name: /medita ahora/i });
    const moments = screen.getByRole("region", { name: /tus momentos de calma/i });
    await within(moments).findByRole("button", { name: /^añadir$/i });

    vi.useFakeTimers();
    fireEvent.click(within(meditate).getByRole("button", { name: "3 min" }));
    fireEvent.click(within(meditate).getByRole("button", { name: /empezar/i }));
    expect(within(meditate).getByRole("timer")).toHaveTextContent("3:00");
    act(() => void vi.advanceTimersByTime(60_000));
    expect(within(meditate).getByRole("timer")).toHaveTextContent("2:00");
    act(() => void vi.advanceTimersByTime(121_000));
    vi.useRealTimers();

    fireEvent.click(within(meditate).getByRole("button", { name: /apuntarlo/i }));
    expect(await within(moments).findByText(/hecho hoy$/i)).toBeInTheDocument();
    const post = fetchMock.mock.calls.find(([url, init]) => url === "/api/agenda/favorites" && init?.method === "POST")!;
    expect(JSON.parse(post[1]!.body as string)).toEqual({ categoryKey: "espiritualidad", kind: "practice", name: "Meditación" });
  });
});

describe("CategoryPage: una categoría creada desde administración (ADM-06)", () => {
  afterEach(() => vi.unstubAllGlobals());

  function stubCreated(page?: { icon: string }) {
    const data: Record<string, unknown> = {
      "/api/categories/translations": [{ catalogId: "k-new", ...(page ? { page } : {}), translations: { es: { name: "Creatividad", description: "Arte y hobbies." } } }],
      "/api/categories": [{ id: "c-new", catalogId: "k-new", name: "Creatividad", status: "active" }],
      "/api/categories/landing?category=k-new": { categoryKey: "k-new", page: { hero: { desktop: "https://files.test/grande.webp", mobile: "https://files.test/movil.webp" }, icon: "palette" }, phrases: {} },
      "/api/assessments": [{ categoryId: "c-new", categoryName: "Creatividad", catalogId: "k-new", score: 6, recordedAt: "2026-12-01T10:00:00Z" }],
      "/api/categories/videos?category=k-new&locale=es": [{ id: "v0", kind: "video", categoryKey: "k-new", locale: "es", youtubeId: "AAAAAAAAAAA", title: "Pintar sin miedo" }],
    };
    vi.stubGlobal("fetch", vi.fn((url: string) => Promise.resolve({ ok: true, json: async () => data[url] ?? [] })));
  }

  it("enseña su imagen de cabecera, su nota, los bloques comunes y sus vídeos, sin los que necesitan contenido curado", async () => {
    stubCreated({ icon: "palette" });
    const { container } = renderPage("k-new");

    expect(await screen.findByRole("heading", { level: 1, name: "Creatividad" })).toBeInTheDocument();
    await waitFor(() => expect(container.querySelector("picture img")).toHaveAttribute("src", "https://files.test/movil.webp"));
    expect(screen.getByText("Imagen generada con IA")).toBeInTheDocument();
    expect(await within(screen.getByRole("region", { name: /tu nota ahora/i })).findByText("6")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /de la comunidad/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /conectado con/i })).not.toBeInTheDocument();
    expect(await screen.findByRole("region", { name: /para inspirarte/i })).toHaveTextContent("Pintar sin miedo");
  });

  it("sin página publicada, lo dice y lleva a todas las categorías", async () => {
    stubCreated();
    renderPage("k-new");

    expect(await screen.findByText(/todavía no tiene página/i)).toBeInTheDocument();
  });
});
