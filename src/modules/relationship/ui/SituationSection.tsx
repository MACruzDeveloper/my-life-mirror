import { useState } from "react";
import Box from "@mui/material/Box";
import Slider from "@mui/material/Slider";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import FavoriteBorderOutlinedIcon from "@mui/icons-material/FavoriteBorderOutlined";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { type ChoiceEffect, ChoiceFeedback, type ChoiceOutcome } from "@modules/categories/ui/landing/ChoiceFeedback";
import { revealSection } from "@modules/categories/ui/landing/revealSection";
import { MIN_SINCE_YEAR, RELATIONSHIP_STATUSES, type RelationshipStatus, relationshipStage } from "@modules/relationship/domain/RelationshipProfile";
import type { RelationshipChoice } from "./relationshipQueries";
import { SINGLE_BLOCKS_ANCHOR, STAGE_PLANS_ANCHOR } from "./relationshipAnchors";
import { LAYOUT } from "@shared/ui/layout";

/** Donde empieza cada etapa, para marcarlo en el control. */
const STAGE_STARTS = [0, 2, 7, 20];

/**
 * RF-49 (Pareja): "Tu situación". Sin pareja, con pareja o prefiero no decirlo;
 * con pareja, los años juntos (se guarda el año en que empezasteis). Lo que se
 * elige decide qué bloques enseña la página: al guardar, lo dice y lleva allí.
 */
export function SituationSection({ choice, canSave, onChoose }: { choice: RelationshipChoice | null; canSave: boolean; onChoose: (next: RelationshipChoice) => Promise<ChoiceOutcome> }) {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  const maxYears = currentYear - MIN_SINCE_YEAR;
  // Mientras se arrastra (o mientras se guarda), se ve el valor elegido; se guarda al soltar o con cada tecla.
  const [dragging, setDragging] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [effect, setEffect] = useState<ChoiceEffect | null>(null);
  const theme = useTheme();
  const years = dragging ?? (choice?.sinceYear !== undefined ? currentYear - choice.sinceYear : null);

  /** Lo que cambia abajo: la situación decide los bloques; los años, los planes de la etapa. */
  function effectOf(next: RelationshipChoice, changed: "status" | "years"): ChoiceEffect {
    if (changed === "years" && next.sinceYear !== undefined) {
      return { message: t("relacion.situacion.respuesta.etapa", { etapa: t(`relacion.etapas.${relationshipStage(next.sinceYear, currentYear)}`) }), target: STAGE_PLANS_ANCHOR, linkLabel: t("relacion.situacion.respuesta.verPlanes") };
    }
    if (next.status === "single") return { message: t("relacion.situacion.respuesta.single"), target: SINGLE_BLOCKS_ANCHOR, linkLabel: t("relacion.situacion.respuesta.verBloques") };
    return { message: t(`relacion.situacion.respuesta.${next.status}`), target: STAGE_PLANS_ANCHOR, linkLabel: t(next.status === "partnered" ? "relacion.situacion.respuesta.verPlanes" : "relacion.situacion.respuesta.verBloques") };
  }

  async function save(next: RelationshipChoice, changed: "status" | "years") {
    setFailed(false);
    const outcome = await onChoose(next);
    setFailed(outcome === "failed");
    // Sin activar la categoría no se guarda: entonces el aviso de siempre, no "Guardado". Lo dice el
    // resultado, no `canSave` al pulsar: antes de llegar las categorías aún no se sabía.
    setEffect(outcome === "saved" ? effectOf(next, changed) : null);
  }

  return (
    <LandingSection icon={FavoriteBorderOutlinedIcon} title={t("relacion.situacion.titulo")} intro={t("relacion.situacion.intro")}>
      <Typography id="relacion-pregunta" variant="subtitle2" component="p" sx={{ mb: 1 }}>
        {t("relacion.situacion.pregunta")}
      </Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        color="secondary"
        value={choice?.status ?? null}
        aria-labelledby="relacion-pregunta"
        onChange={(_, status: RelationshipStatus | null) => {
          // Pulsar la que ya está elegida no la quita; al cambiar, el año se va (solo es de "con pareja").
          if (status) void save(status === "partnered" && choice?.sinceYear !== undefined ? { status, sinceYear: choice.sinceYear } : { status }, "status");
        }}
        sx={{ flexWrap: "wrap" }}
      >
        {RELATIONSHIP_STATUSES.map((status) => (
          <ToggleButton key={status} value={status} sx={{ px: 2 }}>
            {t(`relacion.situacion.opciones.${status}`)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      {choice?.status === "partnered" && (
        <Box sx={{ mt: 3, maxWidth: LAYOUT.narrow }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            <Typography id="relacion-anos" variant="subtitle2" component="p">
              {t("relacion.situacion.anos")}
            </Typography>
            {years !== null && (
              <Typography variant="body2" color="text.secondary">
                {years === 0 ? t("relacion.situacion.menosDeUno") : t("relacion.situacion.anosValor", { count: years })} · {/* La etapa lleva a sus planes, más abajo. */}
                <Link
                  component="button"
                  type="button"
                  variant="body2"
                  color="secondary"
                  onClick={() => revealSection(STAGE_PLANS_ANCHOR, theme.palette.secondary.main)}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.25,
                    verticalAlign: "baseline",
                  }}
                >
                  {t("relacion.situacion.verPlanes", {
                    etapa: t(`relacion.etapas.${relationshipStage(currentYear - years, currentYear)}`),
                  })}
                  <ArrowDownwardIcon fontSize="inherit" />
                </Link>
              </Typography>
            )}
          </Box>
          <Slider
            aria-labelledby="relacion-anos"
            value={years ?? 0}
            min={0}
            max={maxYears}
            marks={STAGE_STARTS.map((value) => ({ value }))}
            color="secondary"
            getAriaValueText={(value) => (value === 0 ? t("relacion.situacion.menosDeUno") : t("relacion.situacion.anosValor", { count: value }))}
            onChange={(_, value) => setDragging(value as number)}
            onChangeCommitted={(_, value) => {
              const chosen = value as number;
              setDragging(chosen);
              // Hasta que se guarde, el valor elegido: si no, la siguiente tecla partiría del anterior.
              void save(
                {
                  status: "partnered",
                  sinceYear: currentYear - chosen,
                },
                "years",
              ).then(() => setDragging((current) => (current === chosen ? null : current)));
            }}
          />
        </Box>
      )}

      {!failed && !canSave && choice ? (
        <Typography role="status" variant="body2" color="text.secondary" sx={{ mt: 1, minHeight: "1.5em" }}>
          {t("relacion.situacion.sinGuardar")}
        </Typography>
      ) : (
        <ChoiceFeedback failed={failed} errorText={t("relacion.situacion.error")} effect={effect} />
      )}
      <Typography variant="caption" color="text.secondary" component="p">
        {t("relacion.situacion.privacidad")}
      </Typography>
    </LandingSection>
  );
}
