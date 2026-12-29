/**
 * Oculto a la vista, no al lector de pantalla (el patrón «sr-only»). En píxeles escritos: en el `sx` de
 * MUI, un número entre 0 y 1 es una fracción (`width: 1` es el 100 %), y así el texto oculto medía lo
 * que la pantalla y la página se salía por la derecha (Trabajo, 29 dic.).
 */
export const VISUALLY_HIDDEN = { position: "absolute", width: "1px", height: "1px", p: 0, m: "-1px", overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: 0 } as const;
