/** Un cuenco: la nota y dos armónicos que no son múltiplos exactos (eso lo hace sonar a metal), cada uno más corto que el anterior. */
const PARTIALS = [
  { frequency: 294, volume: 0.2, seconds: 6 },
  { frequency: 797, volume: 0.07, seconds: 3.5 },
  { frequency: 1529, volume: 0.03, seconds: 1.8 },
];

export interface Bell {
  ring: () => void;
  close: () => void;
}

/**
 * Un toque de campana suave, hecho con osciladores: sin archivo ni licencia. Hay
 * que crearlo dentro de un clic, o el navegador no lo deja sonar. Sin Web Audio,
 * no suena y no falla.
 */
export function createBell(): Bell {
  if (typeof AudioContext === "undefined") return { ring: () => {}, close: () => {} };
  const context = new AudioContext();
  return {
    ring() {
      // Con la pantalla apagada o en otra pestaña el navegador puede haberlo suspendido.
      void context.resume().catch(() => {});
      for (const { frequency, volume, seconds } of PARTIALS) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start = context.currentTime;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + seconds);
      }
    },
    close: () => void context.close().catch(() => {}),
  };
}
