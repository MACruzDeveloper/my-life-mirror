import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { SxProps, Theme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { CHAPTER_CONTAINER_SX, CHAPTER_VEIL, type Chapter } from "../chapters";
import { LAYOUT } from "../layout";
import { PALETTE } from "../theme";
import { FixedBackdrop } from "./FixedBackdrop";

/**
 * El fondo de un «capítulo» (los primeros pasos tras registrarse): la foto fija, con su velo, y al pie que está
 * generada con IA. Va dentro de un contenedor con `CHAPTER_CONTAINER_SX`, que la recorta: lo que sigue a la
 * sección va sobre su fondo de siempre. Al entrar, la foto se acerca despacio 5 s (`.mlm-chapter-in`).
 */
export function ChapterBackdrop({ chapter }: { chapter: Chapter }) {
  const { t } = useTranslation();

  return (
    <>
      <FixedBackdrop mobile={chapter.mobile} desktop={chapter.desktop} overlay={CHAPTER_VEIL} fallbackColor={PALETTE.midnight} layerClassName="mlm-chapter-in" />
      <Typography variant="caption" component="p" sx={{ position: "absolute", right: 12, bottom: 8, m: 0, opacity: 0.75 }}>
        {t("landing.imagenIA")}
      </Typography>
    </>
  );
}

interface ChapterSectionProps {
  chapter: Chapter;
  id?: string;
  /** El id de su título, que da nombre a la sección. */
  labelledBy: string;
  /** Sobre el título, pequeño y en mayúsculas: dónde se está («Paso 1 de 3 · Introducción»). */
  eyebrow: string;
  /** `bottom`: el contenido abajo, como la portada (poco texto); `top`: justo bajo la cabecera (mucho). */
  placement?: "bottom" | "top";
  children: ReactNode;
  sx?: SxProps<Theme>;
}

/**
 * Una sección de capítulo, como la portada: la foto a toda la pantalla (al menos su altura) y, delante, el
 * texto en blanco y sin cajas, alineado a la izquierda. La cabecera va encima, transparente.
 */
export function ChapterSection({ chapter, id, labelledBy, eyebrow, placement = "bottom", children, sx }: ChapterSectionProps) {
  return (
    <Box
      component="section"
      id={id}
      aria-labelledby={labelledBy}
      sx={[
        CHAPTER_CONTAINER_SX,
        {
          minHeight: "100svh",
          display: "flex",
          flexDirection: "column",
          justifyContent: placement === "bottom" ? "flex-end" : "flex-start",
          // Bajo la cabecera (56 px en móvil, 64 en escritorio) y, abajo, sitio para el pie de la foto.
          pt: { xs: "calc(56px + 32px)", sm: "calc(64px + 56px)" },
          pb: { xs: 6, sm: 8 },
          px: { xs: 2, sm: 4 },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <ChapterBackdrop chapter={chapter} />
      <Box sx={{ width: "100%", maxWidth: LAYOUT.page, mx: "auto" }}>
        <Typography variant="overline" component="p" sx={{ opacity: 0.85, mb: 1 }}>
          {eyebrow}
        </Typography>
        {children}
      </Box>
    </Box>
  );
}
