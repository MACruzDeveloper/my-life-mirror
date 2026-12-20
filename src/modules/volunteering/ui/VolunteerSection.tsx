import { useState } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import VolunteerActivismOutlinedIcon from "@mui/icons-material/VolunteerActivismOutlined";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { type ChoiceEffect, ChoiceFeedback } from "@modules/categories/ui/landing/ChoiceFeedback";
import { HELP_WAYS, type HelpWay, VOLUNTEER_CAUSES } from "@modules/volunteering/domain/VolunteerProfile";
import type { VolunteerChoice } from "./volunteeringQueries";
import { CHOOSING_CHARITY_ANCHOR, HELP_IDEAS_ANCHOR } from "./volunteeringAnchors";

/**
 * RF-49 (Voluntariado): "Cómo quieres ayudar". Las causas y si con tiempo, con
 * dinero o con las dos: solo ordenan los bloques de debajo. Nunca el nombre de
 * una organización. Al guardar, dice qué ha cambiado más abajo y lleva allí.
 */
export function VolunteerSection({ choice, onChoose }: { choice: VolunteerChoice | null; onChoose: (next: VolunteerChoice) => Promise<boolean> }) {
  const { t, i18n } = useTranslation();
  const [failed, setFailed] = useState(false);
  const [effect, setEffect] = useState<ChoiceEffect | null>(null);
  const current: VolunteerChoice = choice ?? { causes: [] };

  /** Lo que cambia abajo con la última respuesta: las causas ordenan las ideas; con dinero, la ONG y donar suben. */
  function effectOf(next: VolunteerChoice, changed: "causes" | "way"): ChoiceEffect {
    if (changed === "way" && next.way === "money") return { message: t("voluntariado.situacion.respuesta.dinero"), target: CHOOSING_CHARITY_ANCHOR, linkLabel: t("voluntariado.situacion.respuesta.verOng") };
    if (changed === "way") return { message: t("voluntariado.situacion.respuesta.tiempo"), target: HELP_IDEAS_ANCHOR, linkLabel: t("voluntariado.situacion.respuesta.verIdeas") };
    const causes = new Intl.ListFormat(i18n.language, { type: "conjunction" }).format(next.causes.map((cause) => t(`voluntariado.situacion.causas.${cause}`)));
    const message = next.causes.length > 0 ? t("voluntariado.situacion.respuesta.causas", { causas: causes }) : t("voluntariado.situacion.respuesta.sinCausas");
    return { message, target: HELP_IDEAS_ANCHOR, linkLabel: t("voluntariado.situacion.respuesta.verIdeas") };
  }

  async function save(next: VolunteerChoice, changed: "causes" | "way") {
    setFailed(false);
    const saved = await onChoose(next);
    setFailed(!saved);
    setEffect(saved ? effectOf(next, changed) : null);
  }

  return (
    <LandingSection icon={VolunteerActivismOutlinedIcon} title={t("voluntariado.situacion.titulo")} intro={t("voluntariado.situacion.intro")}>
      <Typography id="voluntariado-causas" variant="subtitle2" component="p" sx={{ mb: 1 }}>
        {t("voluntariado.situacion.causasPregunta")}
      </Typography>
      <Box role="group" aria-labelledby="voluntariado-causas" sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        {VOLUNTEER_CAUSES.map((cause) => {
          const selected = current.causes.includes(cause);
          const causes = selected ? current.causes.filter((item) => item !== cause) : [...current.causes, cause];
          return (
            <Chip
              key={cause}
              label={t(`voluntariado.situacion.causas.${cause}`)}
              color={selected ? "secondary" : "default"}
              variant={selected ? "filled" : "outlined"}
              aria-pressed={selected}
              onClick={() => void save({ ...current, causes: VOLUNTEER_CAUSES.filter((option) => causes.includes(option)) }, "causes")}
            />
          );
        })}
      </Box>

      <Typography id="voluntariado-forma" variant="subtitle2" component="p" sx={{ mt: 3, mb: 1 }}>
        {t("voluntariado.situacion.formaPregunta")}
      </Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        color="secondary"
        value={current.way ?? null}
        aria-labelledby="voluntariado-forma"
        // Pulsar la que ya está elegida no la quita.
        onChange={(_, way: HelpWay | null) => way && void save({ ...current, way }, "way")}
        sx={{ flexWrap: "wrap" }}
      >
        {HELP_WAYS.map((way) => (
          <ToggleButton key={way} value={way} sx={{ textTransform: "none", px: 2 }}>
            {t(`voluntariado.situacion.formas.${way}`)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      <ChoiceFeedback failed={failed} errorText={t("voluntariado.situacion.error")} effect={effect} />
      <Typography variant="caption" color="text.secondary" component="p">
        {t("voluntariado.situacion.privacidad")}
      </Typography>
    </LandingSection>
  );
}
