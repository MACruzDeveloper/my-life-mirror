import { Fragment, lazy, Suspense, useEffect, useRef, useState, type ComponentType, type CSSProperties } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import VolumeOffIcon from "@mui/icons-material/VolumeOff";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { alpha } from "@mui/material/styles";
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
import { HERO_SEAM } from "./landing/mirrorGeometry";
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
 * La de la segunda parte (el amanecer), más clara arriba: el cielo queda detrás de los enlaces de la
 * cabecera, que con el velo de la primera se quedaban en 4,3:1 (medido el 29 dic.).
 */
const SECOND_OVERLAY = veilGradient(HERO_VEILS.second);

/**
 * RF-39. La portada: el lema sobre la imagen (UX-08) y, al bajar, la descripción, que se
 * desliza a la izquierda; «Cómo funciona» tiene su página (UX-15). La cabecera de la app
 * va encima, transparente: con sesión, con la cuenta y «Cerrar sesión».
 */
export function Landing() {
  const { t } = useTranslation();
  const signedIn = useOptionalSession()?.authenticated === true;
  const mirrorAllowed = useMirrorAllowed();
  const tunnelAllowed = useTunnelAllowed();
  // La flecha parpadea hasta que la persona la encuentra (pasa el ratón o llega con el teclado) o baja.
  const [nudging, setNudging] = useState(true);
  // El sonido del túnel, apagado hasta que la persona lo pide.
  const [sound, setSound] = useState(false);

  // La portada se recorre con la flecha, la rueda, el dedo o el teclado, pero sin barra a la vista
  // (decisión del autor). Solo aquí: al salir de la portada vuelve.
  useEffect(() => {
    document.documentElement.classList.add("mlm-no-scrollbar");
    return () => document.documentElement.classList.remove("mlm-no-scrollbar");
  }, []);

  useEffect(() => {
    if (!nudging) return;
    const stop = () => {
      if (window.scrollY > 0) setNudging(false);
    };
    window.addEventListener("scroll", stop, { passive: true });
    return () => window.removeEventListener("scroll", stop);
  }, [nudging]);

  // RF-38: un enlace de recuperación que acaba aquí sigue hasta su pantalla, con su token (o su error).
  if (isRecoveryHash(window.location.hash)) {
    return <Navigate to={{ pathname: "/restablecer-password", hash: window.location.hash }} replace />;
  }

  return (
    <>
      <PageMeta fullTitle={t("seo.portada")} description={t("seo.descripcion")} path="/" />
      {/* UX-08: primera vista a pantalla completa. La imagen es decorativa (no se anuncia). Sin nombre de región:
          el lector de pantalla repetía el lema al entrar en ella; basta con el h1 (auditoría de accesibilidad, 26 dic.). */}
      <Box component="section" sx={[SECTION, { height: "100svh", alignItems: "flex-end", pb: { xs: 2.5, sm: 3 }, color: "common.white", textAlign: "center" }]}>
        <FixedBackdrop mobile={heroMobile} desktop={heroDesktop} overlay={OVERLAY} fallbackColor={PALETTE.midnight}>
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
          <IconButton
            component="a"
            href={`#${NEXT_ID}`}
            aria-label={t("landing.seguir")}
            onClick={scrollToNext}
            size="small"
            // Parpadea suave para que se vea que se puede pulsar (skin.css), hasta que se usa o se baja.
            className={nudging ? "mlm-nudge" : undefined}
            onPointerEnter={() => setNudging(false)}
            onFocus={() => setNudging(false)}
            sx={{ mt: { xs: 2, sm: 2.5 }, color: "common.white", border: "1px solid rgba(255, 255, 255, 0.85)", "&:hover": { bgcolor: "rgba(255, 255, 255, 0.12)" } }}
          >
            <KeyboardArrowDownIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>
      {/* Plan de la portada, fase 7: en escritorio, al bajar se cruza el espejo. Sin él (móvil, «reducir movimiento»), la cortina. */}
      {tunnelAllowed && (
        <>
          <MirrorTunnel first={heroDesktop} second={secondDesktop} secondOverlay={SECOND_OVERLAY} sound={sound} />
          <SoundToggle on={sound} onToggle={() => setSound((current) => !current)} />
        </>
      )}
      {/* Al bajar, esta parte sube sobre su propia imagen, que no se mueve: la primera queda tapada como por una cortina. */}
      {/* Con el túnel, encima de su última pantalla y sin fondo propio: el amanecer es el final del túnel. */}
      <Box id={NEXT_ID} sx={[SECTION, { minHeight: "100svh", alignItems: "flex-end", py: { xs: 6, sm: 8 } }, tunnelAllowed && { mt: "-100vh" }]}>
        {!tunnelAllowed && <FixedBackdrop mobile={secondMobile} desktop={secondDesktop} overlay={SECOND_OVERLAY} fallbackColor={PALETTE.midnight} />}
        <DockedCaption />
      </Box>
      {/* Uno solo para las dos imágenes, fijo en la esquina: no se repite en cada parte. */}
      <AiNote />
    </>
  );
}

const NEXT_ID = "seguir";


/**
 * La posición de la línea en pantalla. Con `background-size: cover` la imagen se escala por el lado
 * que la hace cubrir la pantalla entera, así que la distancia al centro crece con la mayor de las dos escalas.
 */
function seamLeft({ x, width, height }: { x: number; width: number; height: number }) {
  const offset = x - width / 2;
  return `calc(50% + max(${offset} * 100vw / ${width}, ${offset} * 100svh / ${height}))`;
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
    </Box>
  );
}

/** Lo más que dura la bajada con la flecha, aunque haya túnel: despacio, para verlo pasar (8 s, pedido el 29 dic.). */
const SCROLL_MAX_MS = 8000;

/**
 * Baja a la segunda parte despacio (`MOTION.duration.scroll` por pantalla, con el túnel incluido), para
 * que se vea cómo una imagen tapa a la otra: el desplazamiento suave del navegador es demasiado rápido.
 * Quien pide menos movimiento salta directamente. Si la persona toca la rueda, una tecla o la pantalla
 * mientras baja, se para ahí: manda ella.
 */
function scrollToNext(event: React.MouseEvent) {
  const target = document.getElementById(NEXT_ID);
  if (!target) return;
  event.preventDefault();
  const top = target.getBoundingClientRect().top + window.scrollY;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo(0, top);
    return;
  }
  const start = window.scrollY;
  const startedAt = performance.now();
  const duration = Math.min(SCROLL_MAX_MS, MOTION.duration.scroll * Math.max(1, (top - start) / window.innerHeight));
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
function SoundToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  const { t } = useTranslation();
  return (
    <Stack direction="row" spacing={1} sx={{ position: "fixed", left: 12, bottom: 8, zIndex: 2, alignItems: "center", color: "common.white" }}>
      <IconButton size="small" aria-label={t("landing.sonido.activar")} aria-pressed={on} onClick={onToggle} sx={{ color: "inherit" }}>
        {on ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}
      </IconButton>
      {on && (
        <Typography variant="caption" sx={{ opacity: 0.75 }}>
          {t(TUNNEL_VOICES_ON ? "landing.sonido.vozIa" : "landing.sonido.musicaIa")}
        </Typography>
      )}
    </Stack>
  );
}

function AiNote() {
  const { t } = useTranslation();
  return (
    <Typography variant="caption" sx={{ position: "fixed", right: 12, bottom: 8, zIndex: 2, color: "common.white", opacity: 0.75, pointerEvents: "none" }}>
      {t("landing.imagenIA")}
    </Typography>
  );
}
