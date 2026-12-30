import { LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, Mesh, NoColorSpace, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, TextureLoader, Vector2, Vector3, Vector4, WebGLRenderer, type Texture } from "three";
import { coverLayout } from "./mirrorGeometry";
import { HERO_VEILS, TUNNEL, VEIL_RGB, tunnelCamera, type TunnelFrame, type TunnelState } from "./tunnelGeometry";

/**
 * El túnel del espejo (plan de la portada, fase 7): al bajar, la cámara se acerca al espejo de la primera
 * imagen y entra. Dentro, el espejo dentro del espejo (lo que se ve entre dos espejos enfrentados): cada
 * reflejo es la sala alrededor del espejo, más pequeña, más fría y más oscura cuanto más lejos, con el
 * canto encendido como la línea de luz de la portada. Lo que se deja atrás se apaga. Al fondo se abre una
 * luz cálida y un anillo líquido deja ver la segunda imagen, el amanecer, entera al final.
 *
 * Un solo plano a pantalla completa con un shader. No se mueve solo: dibuja cuando cambia el
 * desplazamiento (`render`). En el primer y el último punto del recorrido es igual que la foto de la
 * parte de arriba y la de abajo, con sus velos: no se nota dónde empieza ni dónde acaba.
 */

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uFirst;   // la sala con lluvia (la primera imagen)
  uniform sampler2D uSecond;  // el amanecer (la segunda)
  uniform vec2 uImageSize;
  uniform vec2 uViewport;     // en píxeles CSS
  uniform vec3 uCover;        // escala y desplazamiento de \`cover\`
  uniform vec4 uGlass;        // el cristal: centro y medio ancho y alto, en píxeles de la imagen
  uniform vec2 uPivot;        // el punto de la escena en el centro de la pantalla
  uniform vec2 uCenter;       // el punto de la foto en el centro de la pantalla
  uniform float uZoom;
  uniform float uShrink;
  uniform float uDepth;
  uniform float uTunnel;
  uniform float uReveal;
  uniform float uOverlay;
  uniform vec3 uVeilFirst;
  uniform vec3 uVeilSecond;
  uniform vec3 uVeilColor;
  uniform float uSeamX;      // el canto del espejo, donde la portada enciende su línea de luz
  varying vec2 vUv;

  vec3 picture(sampler2D image, vec2 px) {
    return texture2D(image, vec2(px.x / uImageSize.x, 1.0 - px.y / uImageSize.y)).rgb;
  }

  // El velo de CSS (\`veilGradient\`): de arriba a la mitad (45 %) y de ahí abajo.
  vec3 veiled(vec3 color, vec3 stops, float y) {
    float alpha = y < 0.45 ? mix(stops.x, stops.y, y / 0.45) : mix(stops.y, stops.z, (y - 0.45) / 0.55);
    return mix(color, uVeilColor, alpha);
  }

  void main() {
    vec2 screen = vec2(vUv.x, 1.0 - vUv.y) * uViewport;
    float y = screen.y / uViewport.y;
    vec2 photoPx = (screen - uCover.yz) / uCover.x;
    vec2 px = uPivot + (photoPx - uCenter) / uZoom;

    // En qué reflejo cae este punto: 0 dentro del primer espejo, 1 dentro del segundo...; negativo, fuera.
    vec2 q = px - uGlass.xy;
    float reach = max(abs(q.x) / uGlass.z, abs(q.y) / uGlass.w);
    float level = log(max(reach, 0.0001)) / log(uShrink);
    float k = floor(level);

    vec3 photo = picture(uFirst, px);
    vec3 color = photo;
    // Lo que la cámara ya ha cruzado se queda atrás, a oscuras. Fuera del primer espejo, todo es la sala.
    float behind = smoothstep(0.0, 1.8, uDepth - (max(k, -1.0) + 1.0));
    if (level >= 0.0) {
      // Dentro de cada espejo, la sala de alrededor del espejo, más pequeña: el reflejo del reflejo.
      vec3 room = picture(uFirst, uGlass.xy + q * pow(uShrink, -k - 1.0));
      float ahead = max(0.0, k + 1.0 - uDepth);
      float light = pow(0.76, ahead);
      float grey = dot(room, vec3(0.3, 0.59, 0.11));
      vec3 cold = mix(room, grey * vec3(0.78, 0.9, 1.06), 0.3) * light * 1.2;
      // El canto de cada espejo, encendido como la línea de luz de la portada.
      float f = fract(level);
      float edge = exp(-min(f, 1.0 - f) / 0.012);
      cold += vec3(0.84, 0.91, 1.0) * edge * 0.7 * light;
      color = mix(photo, cold, uTunnel);
    }
    color *= 1.0 - 0.75 * behind;
    // La línea de luz de la portada (\`.mlm-seam\`): 2 px blancos con su resplandor frío y su halo, solo
    // entre el 13 % y el 51 % de la altura. Se apaga al entrar, con el velo.
    float seamPx = abs(px.x - uSeamX) * uCover.x * uZoom;
    float seamMask = smoothstep(0.13, 0.18, y) * (1.0 - smoothstep(0.47, 0.51, y));
    vec3 seam = vec3(1.0) * (1.0 - smoothstep(0.5, 1.5, seamPx))
      + vec3(0.84, 0.91, 1.0) * exp(-seamPx / 1.5) * 0.3
      + vec3(0.67, 0.8, 1.0) * exp(-seamPx / 8.0) * 0.04
      + vec3(0.75, 0.84, 1.0) * max(0.0, 1.0 - seamPx / 48.0) * 0.02;
    color = min(vec3(1.0), color + seam * seamMask * uOverlay);
    color = mix(color, veiled(color, uVeilFirst, y), uOverlay);

    // La salida: primero una luz cálida en el fondo del túnel; después, un anillo líquido que se abre.
    vec2 fromCenter = screen - 0.5 * uViewport;
    float dist = length(fromCenter);
    float corner = length(0.5 * uViewport);
    float glowRadius = mix(0.03, 0.8, smoothstep(0.0, 0.7, uReveal)) * corner;
    float glow = exp(-dist * dist / (glowRadius * glowRadius)) * smoothstep(0.0, 0.25, uReveal) * (1.0 - smoothstep(0.7, 1.0, uReveal));
    color += vec3(1.0, 0.8, 0.55) * glow * 0.3;

    float angle = atan(fromCenter.y, fromCenter.x);
    float radius = smoothstep(0.2, 1.0, uReveal) * corner * 1.1;
    float wavy = radius * (1.0 + 0.018 * sin(angle * 3.0 + uReveal * 7.0) + 0.01 * sin(angle * 5.0 - uReveal * 11.0));
    float inside = 1.0 - smoothstep(wavy - 18.0, wavy + 2.0, dist);
    // Junto al borde, el amanecer se curva como visto a través de agua; al final, nada.
    float rim = exp(-pow((dist - wavy) / 40.0, 2.0)) * (1.0 - smoothstep(0.85, 1.0, uReveal));
    vec2 direction = dist > 0.001 ? fromCenter / dist : vec2(0.0);
    vec3 dawn = picture(uSecond, photoPx - direction * rim * 14.0 / uCover.x);
    dawn = veiled(dawn, uVeilSecond, y);
    color = mix(color, dawn, inside);
    color += vec3(1.0, 0.86, 0.65) * rim * 0.1;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export interface TunnelSceneHandle {
  /** Dibuja un punto del recorrido. */
  render(state: TunnelState): void;
  dispose(): void;
}

/**
 * Crea la escena dentro de `container`, con las imágenes de un encuadre (`frame`: la ancha o la del móvil).
 * Falla (y se queda la imagen de debajo) sin WebGL o sin las imágenes.
 */
export async function createTunnelScene(container: HTMLElement, images: { first: string; second: string }, frame: TunnelFrame): Promise<TunnelSceneHandle> {
  const loader = new TextureLoader();
  const [first, second] = await Promise.all([loader.loadAsync(images.first), loader.loadAsync(images.second)]);
  // La primera, con mipmaps: los reflejos del fondo la dibujan muy pequeña, y sin ellos parpadearía al bajar.
  prepare(first, true);
  prepare(second, false);

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
  container.appendChild(canvas);

  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "low-power" });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  // A pantalla completa: con 1,5 basta para un desenfoque en movimiento, y cuesta la mitad que 2.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

  const { image, glass } = frame;
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      uFirst: { value: first },
      uSecond: { value: second },
      uImageSize: { value: new Vector2(image.width, image.height) },
      uViewport: { value: new Vector2() },
      uCover: { value: new Vector3() },
      uGlass: { value: new Vector4(glass.center.x, glass.center.y, glass.half.x, glass.half.y) },
      uPivot: { value: new Vector2() },
      uCenter: { value: new Vector2() },
      uZoom: { value: 1 },
      uShrink: { value: TUNNEL.shrink },
      uDepth: { value: 0 },
      uTunnel: { value: 0 },
      uReveal: { value: 0 },
      uOverlay: { value: 1 },
      uVeilFirst: { value: new Vector3(...HERO_VEILS.first) },
      uVeilSecond: { value: new Vector3(...HERO_VEILS.second) },
      uVeilColor: { value: new Vector3(...VEIL_RGB.map((channel) => channel / 255)) },
      uSeamX: { value: frame.seamX },
    },
  });
  const geometry = new PlaneGeometry(1, 1);
  const mesh = new Mesh(geometry, material);
  mesh.position.set(0.5, -0.5, 0);
  const scene = new Scene();
  scene.add(mesh);
  const camera = new OrthographicCamera(0, 1, 0, -1, -1, 1);

  let size = "";
  return {
    render(state) {
      // El tamaño de su capa (alta como la pantalla con la barra del navegador escondida), no el de la ventana:
      // en el móvil, la ventana cambia al esconderse la barra, y la foto de CSS que continúa no.
      const viewport = { width: container.clientWidth, height: container.clientHeight };
      // Cambiar el tamaño vacía el lienzo: solo si ha cambiado.
      if (size !== `${viewport.width}x${viewport.height}`) {
        size = `${viewport.width}x${viewport.height}`;
        renderer.setSize(viewport.width, viewport.height, false);
      }
      const cover = coverLayout(image, viewport);
      const view = tunnelCamera(state.depth, frame, cover, viewport);
      const uniforms = material.uniforms;
      uniforms.uViewport.value.set(viewport.width, viewport.height);
      uniforms.uCover.value.set(cover.scale, cover.offsetX, cover.offsetY);
      uniforms.uPivot.value.set(view.pivot.x, view.pivot.y);
      uniforms.uCenter.value.set(view.centerInImage.x, view.centerInImage.y);
      uniforms.uZoom.value = view.scale;
      uniforms.uDepth.value = state.depth;
      uniforms.uTunnel.value = state.tunnel;
      uniforms.uReveal.value = state.reveal;
      uniforms.uOverlay.value = state.overlay;
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      first.dispose();
      second.dispose();
      renderer.dispose();
      // La memoria de la GPU no se libera sola: se suelta el contexto y el lienzo sale de la página.
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

/** Los colores tal cual, como los pinta el navegador con CSS. */
function prepare(map: Texture, mipmaps: boolean) {
  map.colorSpace = NoColorSpace;
  map.generateMipmaps = mipmaps;
  map.minFilter = mipmaps ? LinearMipmapLinearFilter : LinearFilter;
}
