import { useState } from "react";
import Box from "@mui/material/Box";
import Slider from "@mui/material/Slider";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import FavoriteBorderOutlinedIcon from "@mui/icons-material/FavoriteBorderOutlined";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import {
  MIN_SINCE_YEAR,
  RELATIONSHIP_STATUSES,
  type RelationshipStatus,
  relationshipStage,
} from "@modules/relationship/domain/RelationshipProfile";
import type { RelationshipChoice } from "./relationshipQueries";
import { STAGE_PLANS_ANCHOR } from "./relationshipAnchors";

function goToStagePlans() {
  const reduced = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  document
    .getElementById(STAGE_PLANS_ANCHOR)
    ?.scrollIntoView?.({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
}

/** Donde empieza cada etapa, para marcarlo en el control. */
const STAGE_STARTS = [0, 2, 7, 20];

/**
 * RF-49 (Pareja): "Tu situación". Sin pareja, con pareja o prefiero no decirlo;
 * con pareja, los años juntos (se guarda el año en que empezasteis). Lo que se
 * elige decide qué bloques enseña la página.
 */
export function SituationSection({
  choice,
  canSave,
  onChoose,
}: {
  choice: RelationshipChoice | null;
  canSave: boolean;
  onChoose: (next: RelationshipChoice) => Promise<boolean>;
}) {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  const maxYears = currentYear - MIN_SINCE_YEAR;
  // Mientras se arrastra (o mientras se guarda), se ve el valor elegido; se guarda al soltar o con cada tecla.
  const [dragging, setDragging] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const years =
    dragging ??
    (choice?.sinceYear !== undefined ? currentYear - choice.sinceYear : null);

  async function save(next: RelationshipChoice) {
    setFailed(false);
    setFailed(!(await onChoose(next)));
  }

  return (
    <LandingSection
      icon={FavoriteBorderOutlinedIcon}
      title={t("relacion.situacion.titulo")}
      intro={t("relacion.situacion.intro")}
    >
      <Typography
        id="relacion-pregunta"
        variant="subtitle2"
        component="p"
        sx={{ mb: 1 }}
      >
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
          if (status)
            void save(
              status === "partnered" && choice?.sinceYear !== undefined
                ? { status, sinceYear: choice.sinceYear }
                : { status },
            );
        }}
        sx={{ flexWrap: "wrap" }}
      >
        {RELATIONSHIP_STATUSES.map((status) => (
          <ToggleButton
            key={status}
            value={status}
            sx={{ textTransform: "none", px: 2 }}
          >
            {t(`relacion.situacion.opciones.${status}`)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      {choice?.status === "partnered" && (
        <Box sx={{ mt: 3, maxWidth: 560 }}>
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
                {years === 0
                  ? t("relacion.situacion.menosDeUno")
                  : t("relacion.situacion.anosValor", { count: years })}{" "}
                · {/* La etapa lleva a sus planes, más abajo. */}
                <Link
                  component="button"
                  type="button"
                  variant="body2"
                  color="secondary"
                  onClick={goToStagePlans}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.25,
                    verticalAlign: "baseline",
                  }}
                >
                  {t("relacion.situacion.verPlanes", {
                    etapa: t(
                      `relacion.etapas.${relationshipStage(currentYear - years, currentYear)}`,
                    ),
                  })}
                  <ArrowDownwardIcon sx={{ fontSize: "1em" }} />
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
            getAriaValueText={(value) =>
              value === 0
                ? t("relacion.situacion.menosDeUno")
                : t("relacion.situacion.anosValor", { count: value })
            }
            onChange={(_, value) => setDragging(value as number)}
            onChangeCommitted={(_, value) => {
              const chosen = value as number;
              setDragging(chosen);
              // Hasta que se guarde, el valor elegido: si no, la siguiente tecla partiría del anterior.
              void save({
                status: "partnered",
                sinceYear: currentYear - chosen,
              }).then(() =>
                setDragging((current) => (current === chosen ? null : current)),
              );
            }}
          />
        </Box>
      )}

      <Typography
        role="status"
        variant="body2"
        color={failed ? "error" : "text.secondary"}
        sx={{ mt: 1, minHeight: "1.5em" }}
      >
        {failed
          ? t("relacion.situacion.error")
          : !canSave && choice
            ? t("relacion.situacion.sinGuardar")
            : ""}
      </Typography>
      <Typography variant="caption" color="text.secondary" component="p">
        {t("relacion.situacion.privacidad")}
      </Typography>
    </LandingSection>
  );
}
