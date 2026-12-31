import { expect, test } from "@playwright/test";
import { findMovingElements } from "./support/motion";

/**
 * Primer test E2E del proyecto (V&V apartado 1). Deliberadamente limitado a lo que
 * no toca `api/` — un registro/login real de verdad crearía una cuenta real
 * en Supabase Auth en cada ejecución. Cubrir el flujo completo (RF-01) con
 * Playwright es la lección de apartado 1.1, pero necesita antes una decisión sobre
 * cómo aislar los datos de prueba (proyecto de Supabase dedicado, o
 * limpieza tras cada test) — no asumida aquí, ver AGENTS.md/pregunta al usuario.
 */
test.describe("Landing pública", () => {
  test("muestra el lema y enlaza a registro e inicio de sesión en la primera pantalla, no repetidos en la cabecera", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1, name: /Un espejo honesto/ })).toBeVisible();
    const hero = page.locator("section", { has: page.getByRole("heading", { level: 1 }) });
    await expect(hero.getByRole("link", { name: "Crear cuenta" })).toHaveAttribute("href", "/registro");
    await expect(hero.getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute("href", "/login");
    const header = page.getByRole("banner");
    await expect(header.getByRole("link", { name: "Crear cuenta" })).toHaveCount(0);
    await expect(header.getByRole("link", { name: "Iniciar sesión" })).toHaveCount(0);
  });

  test("el enlace de registro navega al formulario con los campos esperados", async ({ page }) => {
    await page.goto("/");
    await page.locator("section", { has: page.getByRole("heading", { level: 1 }) }).getByRole("link", { name: "Crear cuenta" }).click();

    await expect(page).toHaveURL("/registro");
    await expect(page.getByLabel("Nombre")).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel(/^contraseña/i)).toBeVisible();
  });

  test("la política de privacidad es alcanzable y muestra la versión vigente", async ({ page }) => {
    await page.goto("/politica-privacidad");

    await expect(page.getByRole("heading", { name: "Política de privacidad" })).toBeVisible();
    await expect(page.getByText(/versión 2026-12/i)).toBeVisible();
  });
});

test.describe("UX-08: portada con imagen", () => {
  for (const [name, viewport, size, otherSize] of [
    ["móvil", { width: 390, height: 844 }, "828", "1672"],
    ["escritorio", { width: 1280, height: 800 }, "1672", "828"],
  ] as const) {
    test(`en ${name}, la primera vista es la imagen a pantalla completa; al bajar aparecen la segunda imagen y el enlace a "Cómo funciona"`, async ({ page }) => {
      await page.setViewportSize(viewport);
      const images: string[] = [];
      // Solo las descargas de imagen: en desarrollo, Vite sirve además cada import como un módulo.
      // Solo los fondos, por su tamaño: la máscara de la figura (escena del espejo) no cuenta.
      page.on("response", (response) => /portada-[ab]-\d+\./.test(response.url()) && (response.headers()["content-type"] ?? "").startsWith("image/") && images.push(response.url()));
      await page.goto("/");

      // Primera vista: la imagen ocupa exactamente la pantalla, desde arriba del todo.
      const hero = page.locator("section", { has: page.getByRole("heading", { level: 1 }) });
      const box = (await hero.boundingBox())!;
      expect(box.y).toBe(0);
      expect(box.width).toBe(viewport.width);
      expect(box.height).toBe(viewport.height);
      await expect(hero.getByRole("heading", { level: 1 })).toBeInViewport();
      await expect(hero.getByRole("link", { name: "Crear cuenta" })).toBeInViewport();
      await expect(page.getByRole("button", { name: "EN, English" })).toBeInViewport();
      const howItWorks = page.getByRole("link", { name: "Ver cómo funciona" });
      await expect(howItWorks).not.toBeInViewport();

      // La flecha lleva a la segunda parte, que sube sobre su propia imagen de fondo.
      await hero.getByRole("link", { name: "Seguir" }).click();
      // En escritorio, la bajada atraviesa el túnel del espejo (fase 7): hasta 8 s.
      await expect(howItWorks).toBeInViewport({ timeout: 12_000 });
      await expect(howItWorks).toHaveAttribute("href", "/como-funciona");
      // La cabecera (con el idioma) y el aviso de IA se quedan fijos al bajar: siguen a la vista sobre la segunda imagen, y el aviso no está repetido.
      await expect(page.getByRole("button", { name: "EN, English" })).toBeInViewport();
      // Con el sonido (activado por defecto, suena tras el primer gesto: aquí, la flecha), en el móvil el aviso dice también lo de la música.
      const aiNote = page.getByText(/^Imagen (generada|y música generadas) con IA/).filter({ visible: true });
      await expect(aiNote).toHaveCount(1);
      await expect(aiNote).toBeInViewport();

      // Las dos imágenes, cada una en el tamaño de esta pantalla y no en el otro.
      // Distintas: en escritorio, la escena del espejo vuelve a pedir la primera como textura (de la caché).
      await expect.poll(() => new Set(images).size).toBe(2);
      for (const url of images) {
        expect(url).toContain(`-${size}`);
        expect(url).not.toContain(`-${otherSize}`);
      }
      // Nada se sale de la pantalla a lo ancho.
      expect(await page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")).toBe(true);
    });
  }
});

// Plan de la portada, fase 5: la línea de luz se enciende desde el centro, en CSS, sin JavaScript. El lema, quieto: se veía entrar dos veces.
test.describe("Portada: la línea de luz", () => {
  test("al cargar, la línea tiene su entrada y el lema no", async ({ page }) => {
    await page.goto("/");
    const seam = page.locator(".mlm-seam");
    await expect(seam).toHaveCount(1);
    await expect(seam).not.toHaveCSS("animation-name", "none");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("animation-name", "none");
  });

  test.describe("con «reducir movimiento»", () => {
    test.use({ reducedMotion: "reduce" });

    test("la línea está encendida y quieta, y nada se anima", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator(".mlm-seam")).toHaveCSS("opacity", "1");
      expect(await findMovingElements(page)).toEqual([]);
    });
  });
});

// Plan de la portada, fase 6: la escena del espejo (Three.js) llega después de cargar, solo en escritorio.
test.describe("Portada: la escena del espejo", () => {
  /** Si el navegador ha pedido el código de la escena (Three.js), que va en su propio archivo. */
  async function loadsScene(page: import("@playwright/test").Page) {
    let requested = false;
    page.on("request", (request) => /MirrorCanvas|mirrorScene|\/three/.test(request.url()) && (requested = true));
    await page.goto("/");
    await page.waitForLoadState("load");
    await page.waitForTimeout(1500);
    return requested;
  }

  // Su primera ejecución bloquea el navegador entre 120 y 170 ms (medido, CPU 4× más lenta): por eso
  // espera al primer movimiento del ratón, y una carga sin ratón (Lighthouse) no la pide nunca.
  test("en escritorio, llega al mover el ratón, no antes, y su lienzo no se anuncia", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    expect(await loadsScene(page)).toBe(false);

    const requested = page.waitForRequest(/MirrorCanvas|mirrorScene|\/three/);
    await page.mouse.move(900, 300);
    await requested;
    await expect(page.locator("canvas")).toHaveAttribute("aria-hidden", "true");
  });

  // Es decorativa: si su archivo no llega (sin red, un despliegue a medias), se queda la foto.
  test("si no llega, la portada sigue entera", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route(/MirrorCanvas|mirrorScene|\/three/, (route) => route.abort());
    await page.goto("/");
    await page.waitForTimeout(1500);
    await expect(page.getByRole("heading", { level: 1, name: /Un espejo honesto/ })).toBeVisible();
  });

  test("en móvil no se descarga", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await loadsScene(page)).toBe(false);
  });

  test.describe("con «reducir movimiento»", () => {
    test.use({ reducedMotion: "reduce" });

    test("no se descarga, ni hay túnel al bajar: la segunda parte sigue a la primera", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      expect(await loadsScene(page)).toBe(false);
      // Fase 7: sin el tramo del túnel, la segunda parte empieza justo al acabar la primera (la cortina de siempre).
      // Sin haber bajado: su posición en la pantalla es su posición en la página.
      expect(await page.locator("#seguir").evaluate((element) => element.getBoundingClientRect().top)).toBe(900);
    });
  });
});

test.describe("Idioma en las páginas públicas (RNF-10)", () => {
  test("se puede pasar la portada a inglés antes de tener cuenta, y la elección se recuerda", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");

    await page.getByRole("button", { name: "EN, English" }).click();

    await expect(page.getByRole("link", { name: "Create account" }).first()).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await page.reload();
    await expect(page.getByRole("link", { name: "Create account" }).first()).toBeVisible();
  });
});

test.describe("SEO", () => {
  test("una dirección que no existe lo dice, con la cabecera y el camino a la portada, y no se indexa", async ({ page }) => {
    await page.goto("/no-existe");

    await expect(page.getByRole("heading", { level: 1, name: "Esta página no existe" })).toBeVisible();
    await expect(page.getByRole("banner").getByRole("link", { name: "Crear cuenta" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    await expect(page).toHaveTitle("Esta página no existe · MyLifeMirror");
  });
});

test.describe("Líneas de ayuda (RF-30)", () => {
  test("desde el pie de la portada, sin cuenta, se llega a las líneas de ayuda con sus números para llamar", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("contentinfo").getByRole("link", { name: "¿Necesitas ayuda ahora?" }).click();

    await expect(page).toHaveURL(/\/ayuda$/);
    await expect(page.getByRole("heading", { level: 1, name: "¿Necesitas ayuda ahora?" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Llamar al 024" })).toHaveAttribute("href", "tel:024");
    await expect(page.getByRole("link", { name: "Llamar al 112" })).toHaveAttribute("href", "tel:112");
    await expect(page.getByRole("link", { name: "Find A Helpline" })).toHaveAttribute("href", "https://findahelpline.com");
  });
});

test.describe("Capas CSS: el CSS propio gana a Material UI sin !important", () => {
  test("una regla sin capa se impone a la de MUI aunque tenga menos especificidad", async ({ page }) => {
    await page.goto("/");
    const button = page.getByRole("link", { name: "Crear cuenta" }).first();
    await expect(button).toHaveClass(/MuiButton-root/);
    await expect(button).not.toHaveCSS("text-transform", "lowercase");

    // Como si estuviera en skin.css: sin capa, sin !important y con especificidad cero (`:where`), menor
    // que la de MUI (una clase). Sin capas perdería siempre; con ellas gana por estar fuera de la capa `mui`.
    await page.addStyleTag({ content: ":where(.MuiButton-root) { text-transform: lowercase; }" });

    await expect(button).toHaveCSS("text-transform", "lowercase");
  });

  // Fallo real en producción (11 oct.): un `* { box-sizing: border-box }` propio, sin capa, ganaba al
  // `content-box` que MUI necesita en sus campos; quedaban en 33 px de alto y la etiqueta, descolocada.
  test("el CSS propio no deforma los campos de texto de MUI: altura completa y etiqueta centrada", async ({ page }) => {
    await page.goto("/olvide-password");
    const field = page.locator(".MuiInputBase-root").filter({ has: page.getByLabel(/email/i) });

    const box = await field.boundingBox();
    const label = await page.locator("label", { hasText: /email/i }).boundingBox();

    // Al menos el alto de MUI (56 px): el fallo los dejaba en 33. Un punto más con el cuerpo a 17 px es lo esperado.
    expect(box!.height).toBeGreaterThanOrEqual(56);
    // La etiqueta, sin escribir nada, queda dentro del campo y centrada en vertical.
    const labelCentre = label!.y + label!.height / 2;
    expect(Math.abs(labelCentre - (box!.y + box!.height / 2))).toBeLessThan(3);
  });

  test("las pantallas públicas de cuenta dan sitio al rastro de navegación en una sola línea (escritorio)", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 700 });
    await page.goto("/olvide-password");

    const breadcrumbs = page.getByRole("navigation", { name: "breadcrumb" });
    await expect(breadcrumbs).toContainText("Recuperar contraseña");
    // Una línea de texto: menos de dos alturas de línea.
    expect((await breadcrumbs.locator("ol").boundingBox())!.height).toBeLessThan(40);
  });
});

