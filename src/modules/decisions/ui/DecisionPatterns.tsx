import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { decisionPatterns, MIN_REVIEWED_FOR_PATTERNS } from "@modules/decisions/domain/DecisionPatterns";
import type { DecisionDto } from "./queries";

/** De qué lista sale el nombre de cada tipo de patrón. */
const LABELS = { influence: "influenciasOpciones", feeling: "sentimientos" } as const;

/**
 * RF-51, parte A: «Lo que se repite». Desde 8 decisiones revisadas, unas pocas
 * frases contadas con reglas fijas; antes, cuántas lleva. Sin revisadas, nada.
 * Describe, no aconseja (RES-09).
 */
export function DecisionPatterns({ decisions }: { decisions: readonly DecisionDto[] }) {
  const { t } = useTranslation();
  const { reviewed, patterns } = decisionPatterns(decisions);
  if (reviewed === 0) return null;
  if (patterns.length === 0) {
    return reviewed < MIN_REVIEWED_FOR_PATTERNS ? (
      <Typography variant="caption" color="text.secondary" component="p">
        {t("decisiones.patrones.progreso", { min: MIN_REVIEWED_FOR_PATTERNS, count: reviewed })}
      </Typography>
    ) : null;
  }
  return (
    <Box component="section" aria-labelledby="decisiones-patrones" sx={{ p: 2.5, border: 1, borderColor: "divider", bgcolor: "background.paper" }}>
      <Typography id="decisiones-patrones" variant="subtitle2" component="h3" sx={{ mb: 1 }}>
        {t("decisiones.patrones.titulo")}
      </Typography>
      <Box component="ul" sx={{ m: 0, pl: 2.5, display: "flex", flexDirection: "column", gap: 0.5 }}>
        {patterns.map((pattern) => (
          <Typography key={`${pattern.group}-${pattern.kind}-${pattern.key}`} component="li" variant="body2">
            {t(`decisiones.patrones.frases.${pattern.kind}`, {
              grupo: t(`decisiones.patrones.grupos.${pattern.group}`, { total: pattern.total }),
              count: pattern.count,
              nombre: pattern.kind === "alternatives" ? "" : t(`decisiones.${LABELS[pattern.kind]}.${pattern.key}`),
            })}
          </Typography>
        ))}
      </Box>
      <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1 }}>
        {t("decisiones.patrones.nota")}
      </Typography>
    </Box>
  );
}
