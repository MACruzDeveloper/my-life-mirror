import { useState } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import VolunteerActivismOutlinedIcon from "@mui/icons-material/VolunteerActivismOutlined";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { HELP_WAYS, type HelpWay, VOLUNTEER_CAUSES } from "@modules/volunteering/domain/VolunteerProfile";
import type { VolunteerChoice } from "./volunteeringQueries";

/**
 * RF-49 (Voluntariado): "Cómo quieres ayudar". Las causas y si con tiempo, con
 * dinero o con las dos: solo ordenan los bloques de debajo. Nunca el nombre de
 * una organización.
 */
export function VolunteerSection({ choice, onChoose }: { choice: VolunteerChoice | null; onChoose: (next: VolunteerChoice) => Promise<boolean> }) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);
  const current: VolunteerChoice = choice ?? { causes: [] };

  async function save(next: VolunteerChoice) {
    setFailed(false);
    setFailed(!(await onChoose(next)));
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
              onClick={() => void save({ ...current, causes: VOLUNTEER_CAUSES.filter((option) => causes.includes(option)) })}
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
        onChange={(_, way: HelpWay | null) => way && void save({ ...current, way })}
        sx={{ flexWrap: "wrap" }}
      >
        {HELP_WAYS.map((way) => (
          <ToggleButton key={way} value={way} sx={{ textTransform: "none", px: 2 }}>
            {t(`voluntariado.situacion.formas.${way}`)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      <Typography role="status" variant="body2" color="error" sx={{ mt: 1, minHeight: "1.5em" }}>
        {failed ? t("voluntariado.situacion.error") : ""}
      </Typography>
      <Typography variant="caption" color="text.secondary" component="p">
        {t("voluntariado.situacion.privacidad")}
      </Typography>
    </LandingSection>
  );
}
