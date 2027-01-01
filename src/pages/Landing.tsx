import { Fragment, lazy, Suspense, useEffect, useRef, useState, type ComponentType, type CSSProperties } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import VolumeOffIcon from "@mui/icons-material/VolumeOff";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Link from "@mui/material/Link";
import { alpha, type SxProps, type Theme } from "@mui/material/styles";
import { Trans, useTranslation } from "react-i18next";
import { Navigate, Link as RouterLink } from "react-router";
import { isRecoveryHash } from "@modules/accounts/ui/extractTokenFromHash";
import { useOptionalSession } from "@shared/ui/context/SessionContext";
import { MOTION, PALETTE } from "@shared/ui/theme";
import { FixedBackdrop } from "@shared/ui/components/FixedBackdrop";
import { PresentationAudio } from "./PresentationAudio";
import heroDesktop from "../assets/backgrounds/portada-a-1672.webp";
import heroMobile from "../assets/backgrounds/portada-a-828.webp";
import secondDesktop from "../assets/backgrounds/portada-b-1672.webp";
import secondMobile from "../assets/backgrounds/portada-b-828.webp";
import { LAYOUT } from "@shared/ui/layout";
import { PageMeta } from "@shared/ui/components/PageMeta";
import { useMirrorAllowed, useTunnelAllowed } from "./landing/useMirrorAllowed";
import { HERO_GLASS_CENTER, HERO_SEAM } from "./landing/mirrorGeometry";
import { MirrorTunnel, TUNNEL_VOICES_ON } from "./landing/MirrorTunnel";
import { HERO_VEILS, veilGradient } from "./landing/tunnelGeometry";
import { VISUALLY_HIDDEN } from "@shared/ui/visuallyHidden";

/**
 * La escena del espejo (Three.js), en su propio archivo: solo la descarga quien la va a ver. Es
 * decorativa: si el archivo no llega, se queda la foto en vez de romper la portada.
 */
const MirrorCanvas = lazy(async (): Promise<{ default: ComponentType<{ image: string }> }> => {
  try {
    return { default: (await import("./landing/MirrorCanvas")).MirrorCanvas };
  } catch {
    return { default: () => null };
  }
});

/**
 * La capa oscura sobre las imágenes: ligera arriba, donde están las figuras, y más densa
 * abajo, donde va el texto. Es lo único que hace legible el texto blanco (sin sombras, por
 * decisión del autor): si se aclara, hay que volver a medir el contraste en la zona más
 * clara de la imagen, que es la ropa blanca.
 */
const OVERLAY = veilGradient(HERO_VEILS.first);
/**
 * La de la segunda parte (el amanecer), más densa arriba: el cielo queda detrás de los enlaces de la
 * cabecera. Con la imagen de la mujer centrada (30 dic.), el cielo es más claro: con 0,3 se quedaban en
 * 4,3:1; con 0,4, 5,4:1 en escritorio y 5,7:1 en móvil (medido en la zona más clara).
 */
const SECOND_OVERLAY = veilGradient(HERO_VEILS.second);

/**
 * RF-39. La portada: el lema sobre la imagen (UX-08) y, al bajar, la descripción, que se
 * desliza a la izquierda; «Cómo funciona» tiene su página (UX-15). La cabecera de la app
 * va encima, transparente: con sesión, con la cuenta y «Cerrar sesión».
 */
export function Landing() {
  const { t } = useTranslation();
  const session = useOptionalSession();
  // Mientras se comprueba, lo que había la última vez: los botones no saltan de «Crear cuenta» a «Ir a Inicio».
  const signedIn = session?.authenticated === true || (session?.loading === true && session.lastKnown !== undefined);
  const mirrorAllowed = useMirrorAllowed();
  const tunnelAllowed = useTunnelAllowed();
  // El sonido del túnel, activado por defecto (decisión del autor), pero el navegador no deja sonar
  // hasta el primer clic, toque o tecla: hasta entonces, el altavoz sale apagado.
  const [sound, setSound] = useState(true);
  const activated = useUserActivation();
  const audible = sound && activated.active;

  // La portada se recorre con la flecha, la rueda, el dedo o el teclado, pero sin barra a la vista
  // (decisión del autor). Solo aquí: al salir de la portada vuelve.
  useEffect(() => {
    document.documentElement.classList.add("mlm-no-scrollbar");
    return () => document.documentElement.classList.remove("mlm-no-scrollbar");
  }, []);

  // RF-38: un enlace de recuperación que acaba aquí sigue hasta su pantalla, con su token (o su error).
  if (isRecoveryHash(window.location.hash)) {
    return <Navigate to={{ pathname: "/restablecer-password", hash: window.location.hash }} replace />;
  }

  return (
    <>
      <PageMeta fullTitle={t("seo.portada")} description={t("seo.descripcion")} path="/" />
      {/* Recorta los fondos fijos a la portada: con el túnel, el de la primera pantalla va sin recortar (se ve a
          través del túnel al empezar) y, sin esto, asomaba también detrás del pie de página. */}
      <Box sx={{ clipPath: "inset(0)" }}>
        {/* UX-08: primera vista a pantalla completa. La imagen es decorativa (no se anuncia). Sin nombre de región:
          el lector de pantalla repetía el lema al entrar en ella; basta con el h1 (auditoría de accesibilidad, 26 dic.). */}
        {/* Con el túnel, sin recortar su fondo: se ve a través del túnel hasta que este empieza a moverse (MirrorTunnel). */}
        <Box
          component="section"
          id={TOP_ID}
          sx={[SECTION, { height: "100svh", alignItems: "flex-end", pb: { xs: 2.5, sm: 3 }, color: "common.white", textAlign: "center" }, tunnelAllowed && { clipPath: "none" }]}
        >
          {/* Sin túnel, al bajar la foto se acerca al cristal mientras sube la segunda imagen (skin.css). */}
          <FixedBackdrop
            mobile={heroMobile}
            desktop={heroDesktop}
            overlay={OVERLAY}
            fallbackColor={PALETTE.midnight}
            layerClassName={tunnelAllowed ? undefined : "mlm-dive"}
            layerSx={{ transformOrigin: { xs: coverPoint(HERO_GLASS_CENTER.mobile), sm: coverPoint(HERO_GLASS_CENTER.desktop) } }}
          >
            {/* Plan de la portada, fase 6: el espejo responde al ratón. Solo en escritorio y después de cargar. */}
            {mirrorAllowed && (
              <Suspense fallback={null}>
                <MirrorCanvas image={heroDesktop} />
              </Suspense>
            )}
            {/* La línea de luz, sobre el canto del espejo: se enciende desde el centro al cargar (skin.css). */}
            <Box className="mlm-seam" sx={{ left: { xs: seamLeft(HERO_SEAM.mobile), sm: seamLeft(HERO_SEAM.desktop) } }} />
          </FixedBackdrop>
          <Box sx={{ maxWidth: LAYOUT.prose }}>
            {/* La presentación en audio, encima del lema: voz generada con IA, solo al pulsar. */}
            <PresentationAudio />
            {/* UX-15: el lema, grande y en dos líneas, con una palabra de cada una en cursiva con serifa. */}
            {/* Sin la entrada de los títulos (tema): aquí se veía dos veces, al cargar y al montarse la app sobre el HTML ya pintado. */}
            <Typography variant="display" component="h1" className="mlm-still" sx={{ mb: "0.2em" }}>
              <Trans i18nKey="landing.lema" components={{ em: <span className="mlm-serif-em" />, br: <br /> }} />
            </Typography>
            <Typography variant="body1" className="mlm-pretty" sx={{ maxWidth: LAYOUT.narrow, mx: "auto" }}>
              {t("landing.subtitulo")}
            </Typography>
            {/* Crear la cuenta o entrar (también en la cabecera). */}
            <Stack direction="row" spacing={2} sx={{ justifyContent: "center", mt: { xs: 2.5, sm: 3 } }}>
              {signedIn ? (
                <Button component={RouterLink} to="/inicio" variant="onImage" color="secondary">
                  {t("landing.irAInicio")}
                </Button>
              ) : (
                <>
                  <Button component={RouterLink} to="/registro" variant="onImage" color="secondary">
                    {t("landing.crearCuenta")}
                  </Button>
                  <Button component={RouterLink} to="/login" variant="onImage">
                    {t("landing.iniciarSesion")}
                  </Button>
                </>
              )}
            </Stack>
            {/* La flecha lleva a la parte siguiente. Es un enlace: funciona con el teclado y sin JavaScript. */}
            <NudgeArrow direction="down" target={NEXT_ID} label={t("landing.seguir")} sx={{ mt: { xs: 2, sm: 2.5 } }} />
          </Box>
        </Box>
        {/* Plan de la portada, fase 7: al bajar se cruza el espejo. Sin él («reducir movimiento», sin WebGL2), la cortina. */}
        {tunnelAllowed && (
          <>
            <MirrorTunnel first={{ mobile: heroMobile, desktop: heroDesktop }} second={{ mobile: secondMobile, desktop: secondDesktop }} secondOverlay={SECOND_OVERLAY} sound={audible} />
            {/* Si el primer gesto es pulsar el altavoz, lo enciende (se veía apagado), no lo apaga. */}
            <SoundToggle on={audible} onPress={activated.markPress} onToggle={() => (activated.pressedBeforeActive() ? undefined : setSound((current) => !current))} />
          </>
        )}
        {/* Al bajar, esta parte sube sobre su propia imagen, que no se mueve: la primera queda tapada como por una cortina. */}
        {/* Con el túnel, encima de su última pantalla y sin fondo propio: el amanecer es el final del túnel. */}
        <Box id={NEXT_ID} sx={[SECTION, { minHeight: "100svh", alignItems: "flex-end", pt: { xs: 6, sm: 8 }, pb: { xs: 8, sm: 9 } }, tunnelAllowed && { mt: "-100vh" }]}>
          {!tunnelAllowed && <FixedBackdrop mobile={secondMobile} desktop={secondDesktop} overlay={SECOND_OVERLAY} fallbackColor={PALETTE.midnight} layerClassName="mlm-arrive" />}
          <DockedCaption />
          {/* Y la de vuelta, abajo en el centro: sube igual de despacio (con el túnel, al revés). Centrada con márgenes,
              no con `translate`: el parpadeo lo pisaba y la dejaba a un lado, encima del aviso de la imagen en el móvil. */}
          <NudgeArrow direction="up" target={TOP_ID} label={t("landing.volverArriba")} sx={{ position: "absolute", left: 0, right: 0, mx: "auto", width: "fit-content", bottom: { xs: 8, sm: 12 } }} />
        </Box>
      </Box>
      {/* Uno solo para las dos imágenes, fijo en la esquina: no se repite en cada parte. */}
      <AiNote sound={tunnelAllowed && audible} />
    </>
  );
}

const NEXT_ID = "seguir";

/**
 * Para el parpadeo sin salto: al quitar la animación, la flecha volvía de golpe a su sitio (hasta 5 px) y a
 * su opacidad. Se queda donde estaba y vuelve en un momento.
 */
function settle(element: HTMLElement, stop: () => void) {
  const { translate, opacity } = getComputedStyle(element);
  element.style.transition = "none";
  element.style.translate = translate;
  element.style.opacity = opacity;
  stop();
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      element.style.transition = "translate 250ms ease-out, opacity 250ms ease-out, transform 400ms cubic-bezier(0.2, 0.7, 0.2, 1)";
      element.style.translate = "";
      element.style.opacity = "";
      // Y la transición del tema (el fondo al pasar el ratón) vuelve a ser la suya.
      window.setTimeout(() => (element.style.transition = ""), 300);
    }),
  );
}
const TOP_ID = "portada";

/**
 * La flecha de cada parte: un enlace a la otra, que baja (o sube) despacio con `slowScrollTo`. Parpadea suave
 * para que se vea que se puede pulsar (skin.css) hasta que la persona llega con el teclado o se mueve hacia
 * donde apunta (WCAG 2.2.2: lo que se mueve más de 5 s se tiene que poder parar). Al pasar el ratón sigue
 * parpadeando y crece, como los demás botones sobre una imagen (`mlm-hover-grow`): el parpadeo mueve
 * `translate` y la opacidad, y el crecimiento, `transform`; no se pisan.
 */
function NudgeArrow({ direction, target, label, sx }: { direction: "down" | "up"; target: string; label: string; sx: SxProps<Theme> }) {
  const [nudging, setNudging] = useState(true);
  const arrowRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (!nudging) return;
    let last = window.scrollY;
    const stop = () => {
      const moved = window.scrollY - last;
      last = window.scrollY;
      if (direction === "down" ? moved > 0 : moved < 0) {
        if (arrowRef.current) settle(arrowRef.current, () => setNudging(false));
        else setNudging(false);
      }
    };
    window.addEventListener("scroll", stop, { passive: true });
    return () => window.removeEventListener("scroll", stop);
  }, [nudging, direction]);
  const Icon = direction === "down" ? KeyboardArrowDownIcon : KeyboardArrowUpIcon;
  return (
    <IconButton
      component="a"
      ref={arrowRef}
      href={`#${target}`}
      aria-label={label}
      onClick={(event: React.MouseEvent) => slowScrollTo(event, target)}
      size="small"
      className={nudging ? `mlm-hover-grow mlm-nudge mlm-nudge-${direction}` : "mlm-hover-grow"}
      onFocus={(event: React.FocusEvent<HTMLElement>) => nudging && settle(event.currentTarget, () => setNudging(false))}
      sx={[{ color: "common.white", border: "1px solid rgba(255, 255, 255, 0.85)", "&:hover": { bgcolor: "rgba(255, 255, 255, 0.12)" } }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <Icon fontSize="small" />
    </IconButton>
  );
}

/**
 * La posición de la línea en pantalla. Con `background-size: cover` la imagen se escala por el lado
 * que la hace cubrir la pantalla entera, así que la distancia al centro crece con la mayor de las dos escalas. La
 * altura es la del fondo (`100vh`, ver `FixedBackdrop`).
 */
function seamLeft({ x, width, height }: { x: number; width: number; height: number }) {
  return `calc(50% + ${coverOffset(x - width / 2, width, height)})`;
}

/** Un punto de la imagen en pantalla, como `transform-origin` (ver `seamLeft`). */
function coverPoint({ x, y, width, height }: { x: number; y: number; width: number; height: number }) {
  return `calc(50% + ${coverOffset(x - width / 2, width, height)}) calc(50% + ${coverOffset(y - height / 2, width, height)})`;
}

/** Cuánto se aleja del centro, en pantalla, un punto a `offset` px del centro de la imagen: con la mayor escala. */
function coverOffset(offset: number, width: number, height: number) {
  return `${offset < 0 ? "min" : "max"}(${offset} * 100vw / ${width}, ${offset} * 100vh / ${height})`;
}

/** El fondo del texto de la segunda parte: oscuro y translúcido, para leerse en cualquier zona de la imagen. */
const CAPTION_BACKGROUND = alpha(PALETTE.richBlack, 0.6);

/**
 * La descripción y el enlace a «Cómo funciona». En escritorio, cuando la segunda pantalla
 * ya está casi entera a la vista, se desliza despacio del centro a la izquierda (una vez;
 * sin animación si se pide menos movimiento). En móvil, centrada: no hay sitio a los lados.
 */
function DockedCaption() {
  const { t } = useTranslation();
  const captionRef = useRef<HTMLDivElement>(null);
  // Sin forma de saber cuándo se llega (navegador sin IntersectionObserver), el texto se ve desde el principio.
  const [docked, setDocked] = useState(() => typeof IntersectionObserver === "undefined");
  const description = t("landing.descripcion");

  useEffect(() => {
    // Se vigila la segunda pantalla entera, no el texto: el movimiento empieza cuando ya se ha
    // llegado (casi toda a la vista) y no mientras se baja, que es cuando no se ve.
    const screen = captionRef.current?.parentElement;
    if (!screen || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setDocked(true);
        observer.disconnect();
      },
      { threshold: 0.85 },
    );
    observer.observe(screen);
    return () => observer.disconnect();
  }, []);

  return (
    <Box
      ref={captionRef}
      data-docked={docked}
      sx={{
        width: "100%",
        maxWidth: 480,
        bgcolor: CAPTION_BACKGROUND,
        color: "common.white",
        p: { xs: 2.5, sm: 3 },
        // Del centro al borde izquierdo (a 4rem): media pantalla menos medio bloque menos el margen.
        transform: { md: docked ? "translateX(calc(-1 * (50vw - 50% - 4rem)))" : "none" },
        // Despacio y con una pausa breve al principio, para que se vea el desplazamiento entero.
        transition: "transform 1400ms ease-in-out 250ms",
        "@media (prefers-reduced-motion: reduce)": { transition: "none" },
      }}
    >
      <Typography variant="h3" component="p" className="mlm-pretty" sx={{ mb: 2 }}>
        {/* Al llegar, las palabras entran una tras otra (skin.css, `.mlm-word`). El lector de pantalla lee la frase entera. */}
        <Box component="span" sx={VISUALLY_HIDDEN}>
          {description}
        </Box>
        <span aria-hidden>
          {description.split(" ").map((word, index) => (
            <Fragment key={index}>
              {index > 0 && " "}
              <span className="mlm-word" style={{ "--word-index": index } as CSSProperties}>
                {word}
              </span>
            </Fragment>
          ))}
        </span>
      </Typography>
      <Button component={RouterLink} to="/como-funciona" variant="onImage" endIcon={<ArrowForwardIcon />}>
        {t("landing.verComoFunciona")}
      </Button>
      {/* La confianza, en una línea discreta: el detalle, en la tarjeta de la política (PrivacyAtAGlance). */}
      <Link component={RouterLink} to="/politica-privacidad" variant="caption" color="inherit" underline="hover" sx={{ display: "flex", alignItems: "flex-start", gap: 0.75, mt: 2 }}>
        {/* A la altura de la primera línea, no del centro del bloque: medio interlineado por encima. */}
        <LockOutlinedIcon fontSize="inherit" aria-hidden sx={{ flexShrink: 0, mt: "calc((1lh - 1em) / 2)" }} />
        {t("confianza.portada")}
      </Link>
    </Box>
  );
}

/** Lo más que dura la bajada con la flecha, aunque haya túnel: despacio, para verlo pasar (8 s, pedido el 29 dic.). */
const SCROLL_MAX_MS = 8000;

/**
 * Baja a la segunda parte (o vuelve a la primera) despacio (`MOTION.duration.scroll` por pantalla, con el
 * túnel incluido), para que se vea cómo una imagen tapa a la otra: el desplazamiento suave del navegador es
 * demasiado rápido. Quien pide menos movimiento salta directamente. Si la persona toca la rueda, una tecla o
 * la pantalla mientras se mueve, se para ahí: manda ella.
 */
function slowScrollTo(event: React.MouseEvent, id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  event.preventDefault();
  const top = target.getBoundingClientRect().top + window.scrollY;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo(0, top);
    return;
  }
  const start = window.scrollY;
  const startedAt = performance.now();
  const duration = Math.min(SCROLL_MAX_MS, MOTION.duration.scroll * Math.max(1, Math.abs(top - start) / window.innerHeight));
  let stopped = false;
  const stop = () => {
    stopped = true;
  };
  const interruptions = ["wheel", "keydown", "touchstart", "pointerdown"] as const;
  interruptions.forEach((type) => window.addEventListener(type, stop, { once: true, passive: true }));
  const release = () => interruptions.forEach((type) => window.removeEventListener(type, stop));
  // Empieza y acaba suave (ease-in-out cúbica).
  const ease = (progress: number) => (progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2);
  const step = (now: number) => {
    if (stopped) return release();
    const progress = Math.min(1, (now - startedAt) / duration);
    window.scrollTo(0, start + (top - start) * ease(progress));
    if (progress < 1) requestAnimationFrame(step);
    else release();
  };
  requestAnimationFrame(step);
}

/** Lo común a las dos partes: ocupan el ancho, centran su contenido y recortan su fondo fijo. */
const SECTION = {
  position: "relative",
  display: "flex",
  justifyContent: "center",
  width: "100%",
  maxWidth: "100%",
  px: 2,
  // El fondo es `position: fixed`; `clip-path` lo recorta a esta parte. Es lo que da el efecto
  // de que el contenido se desliza sobre imágenes quietas, también en iOS, donde
  // `background-attachment: fixed` no funciona.
  clipPath: "inset(0)",
} as const;

/**
 * El sonido del túnel (plan de la portada, fase 7): fijo en la esquina, apagado al entrar. Encendido, dice
 * que la música (y las voces, cuando estén) son de IA, como la presentación en audio.
 */
/**
 * Si la persona ya ha hecho un gesto en la página (clic, toque o tecla): solo entonces deja el navegador
 * que suene. Llegando desde otra pantalla de la app, ya lo hizo. `markPress`, al empezar a pulsar el
 * altavoz, recuerda si ese era el primer gesto (`pressedBeforeActive`).
 */
function useUserActivation() {
  const [active, setActive] = useState(() => (typeof navigator !== "undefined" && navigator.userActivation?.hasBeenActive) ?? false);
  const firstPress = useRef(false);
  useEffect(() => {
    if (active) return;
    const activate = () => setActive(true);
    const events = ["pointerdown", "keydown"] as const;
    events.forEach((type) => window.addEventListener(type, activate, { once: true }));
    return () => events.forEach((type) => window.removeEventListener(type, activate));
  }, [active]);
  return {
    active,
    markPress: () => {
      firstPress.current = !active;
    },
    pressedBeforeActive: () => {
      const first = firstPress.current;
      firstPress.current = false;
      return first;
    },
  };
}

function SoundToggle({ on, onPress, onToggle }: { on: boolean; onPress: () => void; onToggle: () => void }) {
  const { t } = useTranslation();
  return (
    <Stack direction="row" spacing={1} sx={{ position: "fixed", left: 12, bottom: 8, zIndex: 2, alignItems: "center", color: "common.white" }}>
      <IconButton size="small" aria-label={t("landing.sonido.activar")} aria-pressed={on} onPointerDown={onPress} onKeyDown={onPress} onClick={onToggle} sx={{ color: "inherit" }}>
        {on ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}
      </IconButton>
      {on && (
        // En el móvil, junto al aviso de la imagen (`AiNote`): aquí cruzaba la flecha del centro.
        <Typography variant="caption" sx={{ display: { xs: "none", sm: "inline" }, opacity: 0.75 }}>
          {t(TUNNEL_VOICES_ON ? "landing.sonido.vozIa" : "landing.sonido.musicaIa")}
        </Typography>
      )}
    </Stack>
  );
}

/**
 * El aviso de la imagen generada con IA, en la esquina. En el móvil, con el sonido activado, dice también lo
 * del sonido, en dos líneas: junto al altavoz no cabía sin cruzar la flecha del centro.
 */
function AiNote({ sound }: { sound: boolean }) {
  const { t } = useTranslation();
  return (
    <Typography
      variant="caption"
      sx={{ position: "fixed", right: 12, bottom: 8, zIndex: 2, maxWidth: { xs: 150, sm: "none" }, textAlign: "right", color: "common.white", opacity: 0.75, pointerEvents: "none" }}
    >
      {sound ? (
        <>
          <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
            {t("landing.imagenIA")}
          </Box>
          <Box component="span" sx={{ display: { sm: "none" } }}>
            {t(TUNNEL_VOICES_ON ? "landing.sonido.imagenVozIa" : "landing.sonido.imagenMusicaIa")}
          </Box>
        </>
      ) : (
        t("landing.imagenIA")
      )}
    </Typography>
  );
}
