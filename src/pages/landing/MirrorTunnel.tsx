import { useEffect, useRef } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { PALETTE } from "@shared/ui/theme";
import { HERO_MIRROR, coverLayout } from "./mirrorGeometry";
import { TUNNEL, TUNNEL_COMPLAINTS, complaintAnchor, complaintGaze, smoothstep, tunnelCamera, tunnelProgress, tunnelState } from "./tunnelGeometry";
import type { TunnelSceneHandle } from "./tunnelScene";
import type { Point } from "./tunnelGeometry";
import thoughtStressEs from "../../assets/audio/pensamiento-estres-es.mp3";
import ambience from "../../assets/audio/tunel-ambiente.m4a";

/** Los pensamientos de la figura, en el orden de `TUNNEL_COMPLAINTS` (textos de prueba, decisión del autor). */
const COMPLAINT_KEYS = ["estres", "noLlego", "manana"] as const;
type ComplaintKey = (typeof COMPLAINT_KEYS)[number];

/**
 * Las voces de los pensamientos, por idioma (ElevenLabs, generadas por el autor; de prueba). Las que faltan,
 * en silencio. Solo se descargan al activar el sonido, y solo si están activadas (`TUNNEL_VOICES_ON`).
 */
const VOICES: Record<"es" | "en", Partial<Record<ComplaintKey, string>>> = {
  es: { estres: thoughtStressEs },
  en: {},
};
/** Apagadas hasta tener las seis (decisión del autor, 29 dic.): con una sola, mejor ninguna. */
export const TUNNEL_VOICES_ON = false;

/**
 * El ambiente (piano y órgano, ElevenLabs, generado por el autor): un bucle de 16 s cortado entre dos notas,
 * con la unión fundida, que suena con Web Audio (la etiqueta `audio` deja un hueco al volver a empezar). Suena
 * todo el rato mientras el sonido está activado (decisión del autor): quien baja deprisa también lo oye; para
 * pararlo, el altavoz. Entra con un fundido y queda por debajo de las voces.
 */
const AMBIENCE_VOLUME = 0.6;
/** El fundido de entrada del ambiente (constante de tiempo, s). */
const AMBIENCE_FADE_S = 0.6;

/**
 * Lo que tarda el dibujo en alcanzar el desplazamiento (por segundo): la rueda del ratón baja a saltos de
 * unos 100 px, y sin esto el túnel también saltaba. Solo se suaviza lo que se dibuja, nunca la página.
 */
const FOLLOW_RATE = 7;

/**
 * El fondo de los bocadillos, opaco: la punta se monta sobre el borde y lo tapa; con un fondo translúcido,
 * el borde se veía a través de ella.
 */
const BUBBLE_BACKGROUND = PALETTE.richBlack;
const BUBBLE_BORDER = alpha(PALETTE.antiFlash, 0.45);

/** La punta: cuánto sale del bocadillo, su media base, y a qué distancia del extremo, en px. */
const TAIL = { length: 11, half: 5, fromEnd: 26 } as const;

/**
 * La punta de un bocadillo, hacia la figura: en el lado que da hacia ella (abajo, arriba o a un costado; los
 * bocadillos son anchos, así que se prefieren los de arriba y abajo) y cerca del extremo más próximo. Su
 * base empieza un poco dentro del bocadillo y tapa el borde en ese tramo; solo sus dos lados llevan borde.
 */
function bubbleTail(gaze: Point) {
  const side = Math.abs(gaze.x) * 0.5 > Math.abs(gaze.y) ? (gaze.x < 0 ? "left" : "right") : gaze.y < 0 ? "top" : "bottom";
  const normal = { left: { x: -1, y: 0 }, right: { x: 1, y: 0 }, top: { x: 0, y: -1 }, bottom: { x: 0, y: 1 } }[side];
  // Inclinada hacia la figura, pero siempre hacia fuera: si no, casi tumbada, apenas asomaba.
  const leaning = { x: gaze.x + normal.x * 0.5, y: gaze.y + normal.y * 0.5 };
  const length = Math.hypot(leaning.x, leaning.y);
  const tip = { x: (leaning.x / length) * TAIL.length, y: (leaning.y / length) * TAIL.length };
  const inside = { x: -normal.x * 1.5, y: -normal.y * 1.5 };
  const corner = (sign: number) => `${inside.x - normal.y * TAIL.half * sign} ${inside.y + normal.x * TAIL.half * sign}`;
  const near = gaze.x < 0 ? { left: TAIL.fromEnd } : { right: TAIL.fromEnd };
  // El origen, en el borde interior del lado: el SVG mide 1 px y deja ver lo que sale de él (con 0, no se dibuja).
  const position = { left: { left: 0, top: "50%" }, right: { right: 0, top: "50%" }, top: { top: 0, ...near }, bottom: { top: "100%", ...near } }[side];
  return { path: `M ${corner(-1)} L ${tip.x} ${tip.y} L ${corner(1)}`, position };
}
const TAILS = TUNNEL_COMPLAINTS.map((complaint) => bubbleTail(complaintGaze(complaint)));

/**
 * El tramo del túnel (plan de la portada, fase 7), entre las dos partes de la portada: mide
 * `TUNNEL.travel` pantallas más una, y mientras se baja por él, la escena cruza el espejo. La segunda
 * parte se monta encima de su última pantalla, sin fondo propio: su texto sube mientras se abre el
 * amanecer, sin desplazamiento de más al final. Es decorativo (no se anuncia ni tiene nada que enfocar):
 * el teclado y el lector de pantalla pasan como antes.
 *
 * Su capa es fija y la recorta el propio tramo, como las imágenes de la portada. Debajo del lienzo, la
 * segunda imagen con su velo: es lo que se ve si la escena no llega (la cortina de siempre, más larga).
 * Three.js no se pide hasta el primer gesto, y con el tramo a una pantalla de distancia.
 */
export function MirrorTunnel({ first, second, secondOverlay, sound }: { first: string; second: string; secondOverlay: string; sound: boolean }) {
  const { t, i18n } = useTranslation();
  const voicesRef = useRef<Partial<Record<ComplaintKey, HTMLAudioElement>>>({});
  const language = i18n.resolvedLanguage?.startsWith("en") ? "en" : "es";

  // Con el sonido, el ambiente y cada pensamiento al aparecer su bocadillo (el bucle de dibujo lo pide); sin él, nada.
  useEffect(() => {
    if (!sound) return;
    const voices: Partial<Record<ComplaintKey, HTMLAudioElement>> = {};
    for (const [key, url] of Object.entries(TUNNEL_VOICES_ON ? VOICES[language] : {}) as [ComplaintKey, string][]) {
      voices[key] = new Audio(url);
      voices[key].preload = "auto";
    }
    voicesRef.current = voices;

    const context = new AudioContext();
    const gain = context.createGain();
    gain.gain.value = 0;
    gain.connect(context.destination);
    let source: AudioBufferSourceNode | undefined;
    let stopped = false;
    fetch(ambience)
      .then((response) => response.arrayBuffer())
      .then((data) => context.decodeAudioData(data))
      .then((buffer) => {
        if (stopped) return;
        source = context.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(gain);
        source.start();
        gain.gain.setTargetAtTime(AMBIENCE_VOLUME, context.currentTime, AMBIENCE_FADE_S);
      })
      // Sin el archivo o sin Web Audio, sin ambiente: el sonido es un extra.
      .catch(() => undefined);
    return () => {
      stopped = true;
      Object.values(voices).forEach((voice) => voice.pause());
      voicesRef.current = {};
      source?.stop();
      void context.close();
    };
  }, [sound, language]);
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const complaintRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    let scene: TunnelSceneHandle | undefined;
    let cancelled = false;
    // El lienzo solo aparece donde coincide con lo que hay detrás: fuera de la vista, o al final del todo.
    let shown = false;
    let frame = 0;
    let drawn = -1;
    let previous = 0;
    // Qué bocadillos se han oído en esta bajada: vuelven a sonar si se sube y se vuelve a bajar, nunca al subir.
    const spoken = COMPLAINT_KEYS.map(() => false);

    function draw(now: number) {
      frame = 0;
      const rect = section!.getBoundingClientRect();
      const viewport = { width: window.innerWidth, height: window.innerHeight };
      const target = tunnelProgress(rect.top, rect.height, viewport.height);
      if (scene && !shown && (rect.top >= viewport.height || rect.bottom <= 0 || target >= 1)) {
        shown = true;
        drawn = target;
        stage!.style.opacity = "1";
      }
      if (!scene || !shown || rect.bottom <= 0 || rect.top >= viewport.height) {
        drawn = target;
        previous = 0;
        return;
      }
      const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 1 / 60;
      previous = now;
      const goingDown = target > drawn;
      drawn += (target - drawn) * (1 - Math.exp(-dt * FOLLOW_RATE));
      if (Math.abs(target - drawn) < 0.0005) drawn = target;

      const state = tunnelState(drawn);
      scene.render(state);
      const view = tunnelCamera(state.depth, coverLayout(HERO_MIRROR.image, viewport), viewport);
      TUNNEL_COMPLAINTS.forEach((complaint, index) => {
        const element = complaintRefs.current[index];
        if (!element) return;
        const { point, size } = complaintAnchor(complaint);
        const anchor = view.toScreen(point);
        const scale = view.scale * size;
        // Se lee al pasar por su reflejo, solo dentro del túnel: aparece al acercarse y se va al crecer.
        const opacity = smoothstep(1.2, 1.7, state.depth) * smoothstep(0.35, 0.6, scale) * (1 - smoothstep(1.3, 2.1, scale)) * (1 - smoothstep(0, 0.4, state.reveal));
        element.style.opacity = String(opacity);
        // Solo al bajar: al subir, las voces se repetían al revés y se pisaban.
        if (opacity > 0.5 && !spoken[index] && goingDown) {
          spoken[index] = true;
          const voice = voicesRef.current[COMPLAINT_KEYS[index]];
          if (voice) {
            // Una voz a la vez: la anterior se calla.
            Object.values(voicesRef.current).forEach((other) => other !== voice && other.pause());
            voice.currentTime = 0;
            // Sin permiso del navegador para sonar, en silencio: el sonido es un extra.
            voice.play().catch(() => undefined);
          }
        } else if (opacity < 0.05) spoken[index] = false;
        element.style.transform = `translate(${anchor.x}px, ${anchor.y}px) scale(${scale})`;
      });
      previous = drawn === target ? 0 : now;
      if (drawn !== target) request();
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || scene) return;
        observer.disconnect();
        import("./tunnelScene")
          .then(({ createTunnelScene }) => createTunnelScene(stage, { first, second }))
          .then((created) => {
            if (cancelled) created.dispose();
            else {
              scene = created;
              request();
            }
          })
          // Sin WebGL o sin las imágenes, se queda la segunda imagen: no es un error que deba ver nadie.
          .catch(() => undefined);
      },
      { rootMargin: "100% 0px" },
    );
    // Como la escena de la fase 6: nada hasta el primer gesto (mover el ratón, la rueda, una tecla o bajar).
    // Interpretar Three.js bloquea el navegador más de 100 ms, y así no coincide con la carga.
    const gestures = ["pointermove", "wheel", "keydown", "scroll"] as const;
    const watch = () => {
      gestures.forEach((type) => window.removeEventListener(type, watch));
      if (!cancelled) observer.observe(section);
    };
    gestures.forEach((type) => window.addEventListener(type, watch, { once: true, passive: true }));
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelled = true;
      gestures.forEach((type) => window.removeEventListener(type, watch));
      observer.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      if (frame) cancelAnimationFrame(frame);
      scene?.dispose();
    };
  }, [first, second]);

  return (
    <Box ref={sectionRef} aria-hidden sx={{ position: "relative", height: `${(TUNNEL.travel + 1) * 100}vh`, clipPath: "inset(0)" }}>
      <Box sx={{ position: "fixed", inset: 0, zIndex: -1, backgroundImage: `${secondOverlay}, url(${second})`, backgroundSize: "cover", backgroundPosition: "center" }}>
        <Box ref={stageRef} sx={{ position: "absolute", inset: 0, opacity: 0 }} />
        {COMPLAINT_KEYS.map((key, index) => (
          // Un bocadillo, encima y a la derecha de su punto de anclaje; la punta, hacia la figura.
          <Box
            key={key}
            ref={(element: HTMLDivElement | null) => {
              complaintRefs.current[index] = element;
            }}
            sx={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, opacity: 0, transformOrigin: "0 0", willChange: "transform, opacity" }}
          >
            <Typography
              variant="body1"
              component="span"
              sx={{
                position: "absolute",
                left: -26,
                bottom: 7,
                whiteSpace: "nowrap",
                color: "common.white",
                bgcolor: BUBBLE_BACKGROUND,
                border: 1,
                borderColor: BUBBLE_BORDER,
                borderRadius: "1.5em",
                px: 2,
                py: 1,
              }}
            >
              {t(`landing.quejas.${key}`)}
              <Box component="svg" sx={{ position: "absolute", ...TAILS[index].position, width: 1, height: 1, overflow: "visible" }}>
                <path d={TAILS[index].path} fill={BUBBLE_BACKGROUND} stroke={BUBBLE_BORDER} strokeWidth={1} strokeLinejoin="round" />
              </Box>
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
