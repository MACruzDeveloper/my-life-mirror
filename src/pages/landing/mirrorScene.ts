import { LinearFilter, LinearSRGBColorSpace, Mesh, NoColorSpace, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, TextureLoader, Vector2, Vector4, WebGLRenderer } from "three";
import { HERO_MIRROR, MIRROR_MIN_WIDTH, coverLayout, rainLevel, toScreenRect, type Rect } from "./mirrorGeometry";
import figureMaskUrl from "../../assets/backgrounds/portada-a-mask.png";

/**
 * La escena del espejo de la portada (plan de la portada, fase 6). Dos planos con la misma imagen como
 * textura, que quietos no se distinguen de la foto:
 * - Sobre el espejo: al mover el ratón, un brillo frío recorre el cristal y el reflejo se ondula un poco
 *   alrededor del puntero; al pararse, se apaga despacio. Lo que está delante (la figura) no se deforma.
 * - Sobre el ventanal: la lluvia corre por el cristal mientras se mueve el ratón, más fuerte a la
 *   izquierda (el ruido) y más suave junto al espejo (la calma). Dentro del espejo no llueve: es el otro
 *   lado. La figura y la planta, que están delante, no se mojan.
 *
 * Solo dibuja mientras algo se mueve: con el ratón quieto, la pestaña oculta o la portada fuera de la
 * vista, no gasta nada.
 */

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uImage;
  uniform vec2 uImageSize;
  uniform vec4 uGlass;      // el rectángulo del cristal, en píxeles de la imagen (x, y, ancho, alto)
  uniform vec4 uSlant;      // el borde de arriba y la base, inclinados: su altura a la izquierda y a la derecha
  uniform vec4 uFigure;     // el borde de la figura: de (x, y) a (x, y), en píxeles de la imagen
  uniform vec2 uPointer;    // el puntero, en coordenadas del plano (0-1)
  uniform float uStrength;  // 0: quieto (igual que la foto); 1: con el puntero encima
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    // Este punto, en píxeles de la imagen (y hacia abajo, como en la imagen).
    vec2 px = vec2(uGlass.x + vUv.x * uGlass.z, uGlass.y + (1.0 - vUv.y) * uGlass.w);

    // Dónde se ondula: dentro del cristal, apagándose hacia los bordes para no deformar el marco, y a la
    // derecha de la figura. Arriba y abajo, siguiendo la inclinación del borde y de la base.
    float top = mix(uSlant.x, uSlant.y, vUv.x);
    float base = mix(uSlant.z, uSlant.w, vUv.x);
    float edge = smoothstep(0.0, 0.06, vUv.x) * smoothstep(0.0, 0.06, 1.0 - vUv.x)
      * smoothstep(top, top + 24.0, px.y) * smoothstep(base, base - 20.0, px.y);
    float along = clamp((px.y - uFigure.y) / (uFigure.w - uFigure.y), 0.0, 1.0);
    float figureX = px.y < uFigure.y ? -10000.0 : mix(uFigure.x, uFigure.z, along);
    float front = smoothstep(figureX + 6.0, figureX + 30.0, px.x);
    float mask = edge * front;
    // El brillo solo añade luz, no deforma: llega hasta el marco, con un fundido de 2-3 px.
    float inside = smoothstep(1.0, 4.0, px.x - uGlass.x) * smoothstep(1.0, 4.0, uGlass.x + uGlass.z - px.x)
      * smoothstep(top + 2.0, top + 5.0, px.y) * smoothstep(base - 1.0, base - 4.0, px.y);
    float glow = inside * front;

    // La onda: anillos suaves alrededor del puntero, que se apagan con la distancia.
    float aspect = uGlass.z / uGlass.w;
    vec2 d = (vUv - uPointer) * vec2(aspect, 1.0);
    float dist = length(d);
    float near = exp(-dist * dist * 7.0);
    vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0);
    float wave = sin(dist * 38.0 - uTime * 2.6);
    // Justo bajo el puntero la dirección cambia de un píxel a otro: ahí la onda se apaga (si no, un punto).
    float calm = smoothstep(0.0, 0.03, dist);
    vec2 offset = dir / vec2(aspect, 1.0) * wave * 0.009 * near * calm * uStrength * mask;

    vec2 uv = vec2(px.x / uImageSize.x, 1.0 - px.y / uImageSize.y);
    uv += offset * (uGlass.zw / uImageSize);
    vec3 color = texture2D(uImage, uv).rgb;

    // El brillo: una franja diagonal y fría que pasa por el puntero.
    float band = (vUv.x - uPointer.x) * aspect * 0.9 + (vUv.y - uPointer.y) * 0.45;
    float sheen = exp(-band * band * 60.0) * exp(-dist * dist * 2.0);
    color += vec3(0.62, 0.78, 0.95) * sheen * 0.38 * uStrength * glow;

    // Quieto, el plano es transparente y se ve la foto de debajo. Donde no hay onda, el plano repite la foto.
    gl_FragColor = vec4(color, glow * clamp(uStrength * 3.0, 0.0, 1.0));
  }
`;

/**
 * La lluvia: hilos de agua que bajan por el cristal, en dos capas (finos y rápidos; gruesos y lentos),
 * y que desvían un poco lo que hay detrás. Solo sobre el cristal: los marcos, oscuros, quedan secos.
 */
const RAIN_FRAGMENT = /* glsl */ `
  uniform sampler2D uImage;
  uniform sampler2D uFigureMask; // la silueta de la figura, recortada al ventanal (blanco = figura)
  uniform vec2 uImageSize;
  uniform vec4 uWindow;          // el ventanal, en píxeles de la imagen
  uniform vec4 uPlant;           // la planta, delante del ventanal
  uniform float uStrength;       // 0: quieto; 1: tormenta
  uniform float uTime;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  // Una capa de hilos: columnas de \`width\` px, gotas de \`len\` px que bajan a \`speed\` alturas por segundo.
  // Devuelve el brillo del hilo y cuánto desvía la imagen.
  vec2 streaks(vec2 px, float width, float len, float speed, float density) {
    float column = floor(px.x / width);
    float seed = hash(vec2(column, width));
    float y = px.y / len - uTime * speed * (0.7 + 0.6 * seed) + seed * 17.0;
    float drop = floor(y);
    // Cada gota entra y sale con un fundido al cambiar la intensidad: ninguna aparece ni se corta de golpe.
    float on = smoothstep(1.0 - density, 1.0 - density + 0.15, hash(vec2(column, drop)));
    float cell = fract(y);
    float tail = pow(cell, 3.0) * smoothstep(1.0, 0.94, cell);
    float across = abs(fract(px.x / width) - 0.5) * 2.0;
    float line = smoothstep(0.6, 0.0, across);
    float glow = line * tail * on;
    return vec2(glow, glow * (fract(px.x / width) - 0.5));
  }

  void main() {
    vec2 px = vec2(uWindow.x + vUv.x * uWindow.z, uWindow.y + (1.0 - vUv.y) * uWindow.w);
    vec2 uv = vec2(px.x / uImageSize.x, 1.0 - px.y / uImageSize.y);
    vec3 behind = texture2D(uImage, uv).rgb;

    // Dónde se moja: cristal (no los marcos, que son casi negros), sin la figura ni la planta.
    float glass = smoothstep(0.03, 0.1, dot(behind, vec3(0.2126, 0.7152, 0.0722)));
    float figure = texture2D(uFigureMask, vUv).r;
    vec2 inPlant = step(uPlant.xy, px) * step(px, uPlant.xy + uPlant.zw);
    float mask = glass * (1.0 - figure) * (1.0 - inPlant.x * inPlant.y)
      * smoothstep(0.0, 0.03, vUv.x) * smoothstep(0.0, 0.03, 1.0 - vUv.x);

    float density = 0.7 * sqrt(uStrength);
    vec2 fine = streaks(px, 4.0, 90.0, 2.4, density);
    vec2 thick = streaks(px + vec2(1.7, 0.0), 9.0, 220.0, 1.1, density * 0.6);
    float glow = fine.x * 0.55 + thick.x;
    vec2 bend = vec2(fine.y + thick.y * 2.0, 0.0) * 3.0 / uImageSize;
    vec3 color = texture2D(uImage, uv + bend).rgb + vec3(0.72, 0.84, 1.0) * glow * 0.32;

    // Las gotas se van apagando con la intensidad; el plano solo se funde al final, cuando ya quedan pocas.
    gl_FragColor = vec4(color, mask * clamp(uStrength * 8.0, 0.0, 1.0));
  }
`;

export interface MirrorSceneHandle {
  dispose(): void;
}

/** Cuánto dura el destello de bienvenida, al llegar la escena: recorre el cristal de arriba abajo una vez. */
const INTRO_MS = 1800;
/** Cuánto sigue vivo el espejo después de que el ratón se pare. */
const IDLE_MS = 1200;
/**
 * La lluvia no para en seco: sigue igual un poco más que el espejo y luego amaina, en `RAIN_FADE_S`.
 * Del último movimiento a la foto quieta, menos de 5 s (WCAG 2.2.2).
 */
const RAIN_HOLD_MS = 1500;
const RAIN_FADE_S = 2.5;
/** Hasta qué distancia del espejo (px de pantalla) responde al puntero. */
const REACH_PX = 160;

export async function createMirrorScene(container: HTMLElement, imageUrl: string): Promise<MirrorSceneHandle> {
  const loader = new TextureLoader();
  const [texture, figureMask] = await Promise.all([loader.loadAsync(imageUrl), loader.loadAsync(figureMaskUrl)]);
  // Los colores de la textura pasan tal cual, sin conversiones: así coinciden con la foto de debajo.
  for (const map of [texture, figureMask]) {
    map.colorSpace = NoColorSpace;
    map.minFilter = LinearFilter;
    map.generateMipmaps = false;
  }

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
  container.appendChild(canvas);

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const { image, glass, top, base, figure, window: windowRect, plant } = HERO_MIRROR;
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    uniforms: {
      uImage: { value: texture },
      uImageSize: { value: new Vector2(image.width, image.height) },
      uGlass: { value: new Vector4(glass.x, glass.y, glass.width, glass.height) },
      uSlant: { value: new Vector4(top.left, top.right, base.left, base.right) },
      uFigure: { value: new Vector4(figure.from.x, figure.from.y, figure.to.x, figure.to.y) },
      uPointer: { value: new Vector2(0.5, 0.5) },
      uStrength: { value: 0 },
      uTime: { value: 0 },
    },
  });
  const rainMaterial = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: RAIN_FRAGMENT,
    transparent: true,
    uniforms: {
      uImage: { value: texture },
      uFigureMask: { value: figureMask },
      uImageSize: { value: new Vector2(image.width, image.height) },
      uWindow: { value: new Vector4(windowRect.x, windowRect.y, windowRect.width, windowRect.height) },
      uPlant: { value: new Vector4(plant.x, plant.y, plant.width, plant.height) },
      uStrength: { value: 0 },
      uTime: { value: 0 },
    },
  });
  const geometry = new PlaneGeometry(1, 1);
  const mesh = new Mesh(geometry, material);
  const rainMesh = new Mesh(geometry, rainMaterial);
  const scene = new Scene();
  scene.add(mesh, rainMesh);
  const camera = new OrthographicCamera(0, 1, 0, -1, -1, 1);

  let screenRect: Rect = { x: 0, y: 0, width: 0, height: 0 };
  let enabled = true;
  function layout() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    enabled = width >= MIRROR_MIN_WIDTH;
    renderer.setSize(width, height, false);
    camera.right = width;
    camera.bottom = -height;
    camera.updateProjectionMatrix();
    const cover = coverLayout(image, { width, height });
    screenRect = toScreenRect(cover, glass);
    place(mesh, screenRect);
    place(rainMesh, toScreenRect(cover, windowRect));
  }
  function place(target: Mesh, rect: Rect) {
    target.scale.set(rect.width, rect.height, 1);
    target.position.set(rect.x + rect.width / 2, -(rect.y + rect.height / 2), 0);
  }
  layout();

  // El puntero, en píxeles de pantalla; el que se dibuja lo sigue con algo de retraso, para que fluya.
  const target = { x: screenRect.x + screenRect.width / 2, y: 0 };
  const shown = { ...target };
  let strength = 0;
  let rain = 0;
  let lastMove = -Infinity;
  const introStart = performance.now();
  let running = false;
  let visible = true;
  let previous = 0;

  function reach(): number {
    const dx = Math.max(screenRect.x - target.x, 0, target.x - (screenRect.x + screenRect.width));
    const dy = Math.max(screenRect.y - target.y, 0, target.y - (screenRect.y + screenRect.height));
    return 1 - Math.min(1, Math.hypot(dx, dy) / REACH_PX);
  }

  function frame(now: number) {
    const dt = Math.min(0.05, (now - (previous || now)) / 1000);
    previous = now;
    const intro = (now - introStart) / INTRO_MS;
    let goal = now - lastMove < IDLE_MS ? reach() : 0;
    if (intro < 1) {
      // El destello de bienvenida: el brillo baja por el cristal y se apaga.
      target.x = screenRect.x + screenRect.width * 0.55;
      target.y = screenRect.y + screenRect.height * (0.1 + 0.6 * intro);
      goal = Math.max(goal, 0.7 * Math.sin(Math.PI * intro));
    }
    strength += (goal - strength) * Math.min(1, dt * 4);
    // La lluvia arrecia deprisa y amaina despacio, a ritmo constante, hasta parar.
    const rainGoal = now - lastMove < IDLE_MS + RAIN_HOLD_MS ? rainLevel(target.x, screenRect.x) : 0;
    rain = rainGoal > rain ? rain + (rainGoal - rain) * Math.min(1, dt * 3) : Math.max(rainGoal, rain - dt / RAIN_FADE_S);
    const follow = 1 - Math.exp(-dt * 10);
    shown.x += (target.x - shown.x) * follow;
    shown.y += (target.y - shown.y) * follow;

    const uniforms = material.uniforms;
    uniforms.uStrength.value = enabled ? strength : 0;
    uniforms.uTime.value += dt * (0.4 + strength);
    uniforms.uPointer.value.set((shown.x - screenRect.x) / screenRect.width, 1 - (shown.y - screenRect.y) / screenRect.height);
    rainMaterial.uniforms.uStrength.value = enabled ? rain : 0;
    rainMaterial.uniforms.uTime.value += dt;
    renderer.render(scene, camera);

    if (intro >= 1 && goal === 0 && strength < 0.002 && rainGoal === 0 && rain < 0.002) stop();
  }

  function start() {
    if (running || !visible || !enabled) return;
    running = true;
    previous = 0;
    renderer.setAnimationLoop(frame);
  }
  function stop() {
    running = false;
    renderer.setAnimationLoop(null);
    material.uniforms.uStrength.value = 0;
    rainMaterial.uniforms.uStrength.value = 0;
    renderer.render(scene, camera);
  }

  function onPointerMove(event: PointerEvent) {
    target.x = event.clientX;
    target.y = event.clientY;
    lastMove = performance.now();
    start();
  }
  function onResize() {
    layout();
    if (!enabled) stop();
  }
  function onVisibility() {
    visible = document.visibilityState === "visible" && sectionInView;
    if (visible) start();
    else if (running) stop();
  }

  // Solo mientras la primera pantalla está a la vista: al bajar, la tapa la segunda.
  let sectionInView = true;
  const section = container.closest("section");
  const observer =
    section && typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
          sectionInView = entry.isIntersecting;
          onVisibility();
        })
      : undefined;
  if (section) observer?.observe(section);

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", onVisibility);
  start();

  return {
    dispose() {
      renderer.setAnimationLoop(null);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
      geometry.dispose();
      material.dispose();
      rainMaterial.dispose();
      texture.dispose();
      figureMask.dispose();
      renderer.dispose();
      // La memoria de la GPU no se libera sola: se suelta el contexto y el lienzo sale de la página.
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
