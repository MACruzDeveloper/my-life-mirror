// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter } from "react-router";
import i18n from "@shared/ui/i18n";
import { Header } from "@shared/ui/components/Header";

function renderHeader(props: Partial<React.ComponentProps<typeof Header>> = {}, path = "/inicio") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Header displayName="ana@ejemplo.com" onLogout={() => {}} {...props} />
    </MemoryRouter>,
  );
}

describe("Header", () => {
  afterEach(async () => {
    await i18n.changeLanguage("es");
  });

  it("muestra el logo de texto y el nombre/email de la sesión activa; en la propia portada, el logo no es un enlace", () => {
    const { unmount } = renderHeader();

    // El logo lleva a la portada (la página de presentación).
    expect(screen.getByRole("link", { name: "MyLifeMirror" })).toHaveAttribute("href", "/");
    expect(screen.getByText("ana@ejemplo.com")).toBeInTheDocument();
    unmount();

    renderHeader({}, "/");
    expect(screen.getByText("MyLifeMirror")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "MyLifeMirror" })).not.toBeInTheDocument();
  });

  it("UX-15: sin sesión, Categorías y Acerca de (marcada en sus dos pestañas), con Iniciar sesión y Crear cuenta; mientras se sabe, sin botones de cuenta", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/sobre-el-proyecto"]}>
        <Header />
      </MemoryRouter>,
    );

    const nav = within(screen.getByRole("navigation"));
    expect(nav.getByRole("link", { name: "Categorías" })).toHaveAttribute("href", "/categorias");
    expect(nav.getByRole("link", { name: "Acerca de" })).toHaveAttribute("href", "/como-funciona");
    expect(nav.getByRole("link", { name: "Acerca de" })).toHaveAttribute("aria-current", "page");
    expect(nav.queryByRole("link", { name: "Inicio" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Crear cuenta" })).toHaveAttribute("href", "/registro");
    expect(screen.queryByRole("group", { name: "Mi cuenta" })).not.toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter initialEntries={["/categorias"]}>
        <Header pending />
      </MemoryRouter>,
    );
    expect(screen.queryByRole("link", { name: "Iniciar sesión" })).not.toBeInTheDocument();
  });

  it("la navegación lleva a Inicio, Categorías, Entrevista y Acerca de", () => {
    renderHeader();

    const nav = within(screen.getByRole("navigation"));
    expect(nav.getByRole("link", { name: "Inicio" })).toHaveAttribute("href", "/inicio");
    expect(nav.getByRole("link", { name: "Categorías" })).toHaveAttribute("href", "/categorias");
    expect(nav.getByRole("link", { name: "Entrevista" })).toHaveAttribute("href", "/perfil/entrevista");
    expect(nav.getByRole("link", { name: "Acerca de" })).toHaveAttribute("href", "/como-funciona");
  });

  it("el nombre abre un menú con Mi perfil y Cerrar sesión; Administración, solo para un admin", () => {
    const onLogout = vi.fn();
    const { unmount } = renderHeader({ onLogout });

    fireEvent.click(screen.getByRole("button", { name: /ana@ejemplo\.com/ }));
    let menu = within(screen.getByRole("menu"));
    expect(menu.getByRole("menuitem", { name: "Mi perfil" })).toHaveAttribute("href", "/perfil");
    expect(menu.queryByRole("menuitem", { name: /administración/i })).not.toBeInTheDocument();
    fireEvent.click(menu.getByRole("menuitem", { name: "Cerrar sesión" }));
    expect(onLogout).toHaveBeenCalledTimes(1);
    unmount();

    renderHeader({ isAdmin: true });
    fireEvent.click(screen.getByRole("button", { name: /ana@ejemplo\.com/ }));
    menu = within(screen.getByRole("menu"));
    expect(menu.getByRole("menuitem", { name: /administración/i })).toHaveAttribute("href", "/admin");
  });

  describe("en móvil (UX-03)", () => {
    function narrowScreen() {
      vi.stubGlobal("matchMedia", (query: string) => ({
        matches: true,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }));
    }

    afterEach(() => vi.unstubAllGlobals());

    it("muestra logo, idioma y un botón de menú, sin los enlaces sueltos", () => {
      narrowScreen();
      renderHeader({ isAdmin: true });

      expect(screen.getByText("MyLifeMirror")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "EN, English" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /abrir menú/i })).toBeInTheDocument();
      expect(screen.queryByRole("link", { name: /inicio/i })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /cerrar sesión/i })).not.toBeInTheDocument();
    });

    it("el menú lleva la navegación, el nombre de la sesión y cerrar sesión", () => {
      narrowScreen();
      const onLogout = vi.fn();
      renderHeader({ onLogout });

      fireEvent.click(screen.getByRole("button", { name: /abrir menú/i }));
      const menu = screen.getByRole("menu");
      expect(within(menu).getByRole("menuitem", { name: /inicio/i })).toHaveAttribute("href", "/inicio");
      expect(within(menu).getByRole("menuitem", { name: "Categorías" })).toHaveAttribute("href", "/categorias");
      expect(within(menu).getByRole("menuitem", { name: "Entrevista" })).toHaveAttribute("href", "/perfil/entrevista");
      expect(within(menu).getByRole("menuitem", { name: /mi perfil/i })).toHaveAttribute("href", "/perfil");
      expect(within(menu).queryByRole("menuitem", { name: /administración/i })).not.toBeInTheDocument();
      expect(within(menu).getByText("ana@ejemplo.com")).toBeInTheDocument();

      fireEvent.click(within(menu).getByRole("menuitem", { name: /cerrar sesión/i }));
      expect(onLogout).toHaveBeenCalledTimes(1);
    });

    it("un admin ve también Administración en el menú", () => {
      narrowScreen();
      renderHeader({ isAdmin: true });

      fireEvent.click(screen.getByRole("button", { name: /abrir menú/i }));
      expect(within(screen.getByRole("menu")).getByRole("menuitem", { name: /administración/i })).toHaveAttribute("href", "/admin");
    });

  });

  it("RF-26: con avatar elegido lo enseña junto al nombre; sin él, solo el nombre", () => {
    const { unmount } = renderHeader({ displayName: "Ana", avatarKey: "longBraids" });
    expect(screen.getByRole("img", { name: /dos trenzas largas/i })).toHaveAttribute("src", "/avatars/longBraids.webp");
    unmount();

    renderHeader({ displayName: "Ana" });
    expect(screen.queryByRole("img", { name: /dos trenzas largas/i })).not.toBeInTheDocument();
  });

});
