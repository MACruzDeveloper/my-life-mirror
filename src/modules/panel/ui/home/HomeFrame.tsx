import type { ReactNode } from "react";
import { ProtectedLayout } from "@shared/ui/components/ProtectedLayout";
import { useFirstVisit } from "./useFirstVisit";

/**
 * El marco de Inicio. La primera vez (sin ninguna puntuación) es una página de capítulos, como la portada: la
 * cabecera va transparente encima de la foto. Decide con `useFirstVisit`, igual que `Home`, sin otra llamada.
 * Va aparte de `Home` para que la cabecera salga ya mientras llega el código de la pantalla (App.tsx).
 */
export function HomeFrame({ children }: { children: ReactNode }) {
  return <ProtectedLayout overlayHeader={useFirstVisit() === true}>{children}</ProtectedLayout>;
}
