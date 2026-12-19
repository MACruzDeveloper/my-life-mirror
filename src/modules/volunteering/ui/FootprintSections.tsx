import { useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import EnergySavingsLeafOutlinedIcon from "@mui/icons-material/EnergySavingsLeafOutlined";
import GavelOutlinedIcon from "@mui/icons-material/GavelOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { InfoCard, InfoCardList } from "@modules/categories/ui/landing/InfoCards";
import { CAR_LABELS, type CarLabel, HABIT_AREAS, HABITS, HOME_RATINGS, type HomeRating } from "@modules/volunteering/domain/Footprint";
import { VOLUNTEERING_CONTENT, footprintLink, webSearchUrl } from "@modules/volunteering/domain/volunteeringContent";
import type { FootprintChoice } from "./footprintQueries";

type Mark = "doing" | "wanted";

/** Un enlace a otra web, en otra pestaña. */
function OutLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} target="_blank" rel="noopener noreferrer" variant="body2" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, alignSelf: "flex-start" }}>
      {label}
      <OpenInNewIcon sx={{ fontSize: 16 }} aria-hidden />
    </Link>
  );
}

/** El consejo según la letra: A y B, poco que hacer; C y D, mejoras sin obras grandes; de la E a la G, donde más se nota. */
function homeAdvice(rating: HomeRating): "buena" | "media" | "baja" | "unknown" {
  if (rating === "A" || rating === "B") return "buena";
  if (rating === "C" || rating === "D") return "media";
  return rating === "unknown" ? "unknown" : "baja";
}

/** Guardar y avisar si falla: lo comparten los dos bloques. */
function useSaver(onSave: (next: FootprintChoice) => Promise<boolean>) {
  const [failed, setFailed] = useState(false);
  async function save(next: FootprintChoice) {
    setFailed(false);
    setFailed(!(await onSave(next)));
  }
  return { failed, save };
}

/**
 * RF-49 (Voluntariado, fase 2): "Tu huella". Lo que ya hace y lo que quiere
 * empezar, por áreas. Sin puntuación ni comparaciones (decisión del autor):
 * solo cuántos de cada.
 */
export function FootprintSection({ footprint, onSave }: { footprint: FootprintChoice; onSave: (next: FootprintChoice) => Promise<boolean> }) {
  const { t } = useTranslation();
  const { failed, save } = useSaver(onSave);

  function mark(key: string, value: Mark | null) {
    const doing = footprint.doing.filter((item) => item !== key);
    const wanted = footprint.wanted.filter((item) => item !== key);
    void save({ ...footprint, doing: value === "doing" ? [...doing, key] : doing, wanted: value === "wanted" ? [...wanted, key] : wanted });
  }

  return (
    <LandingSection icon={EnergySavingsLeafOutlinedIcon} title={t("voluntariado.huella.titulo")} intro={t("voluntariado.huella.intro")}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {t("voluntariado.huella.resumen", { hechos: footprint.doing.length, quiero: footprint.wanted.length })}
      </Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}>
        {HABIT_AREAS.map((area) => (
          <Box key={area} component="section" aria-label={t(`voluntariado.huella.areas.${area}`)} sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2, bgcolor: "background.paper" }}>
            <Typography variant="subtitle2" component="h3" sx={{ mb: 1 }}>
              {t(`voluntariado.huella.areas.${area}`)}
            </Typography>
            <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "flex", flexDirection: "column", gap: 1.5 }}>
              {HABITS.filter((habit) => habit.area === area).map((habit) => {
                const name = t(`voluntariado.huella.habitos.${habit.key}`);
                const current: Mark | null = footprint.doing.includes(habit.key) ? "doing" : footprint.wanted.includes(habit.key) ? "wanted" : null;
                return (
                  <Box component="li" key={habit.key} aria-label={name} sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, alignItems: { sm: "center" }, justifyContent: "space-between", gap: 1 }}>
                    <Typography variant="body2">{name}</Typography>
                    {/* Pulsar la marcada la quita. */}
                    <ToggleButtonGroup exclusive size="small" color="secondary" value={current} aria-label={name} onChange={(_, value: Mark | null) => mark(habit.key, value)} sx={{ flexShrink: 0 }}>
                      <ToggleButton value="doing" sx={{ textTransform: "none", py: 0.25 }}>
                        {t("voluntariado.huella.yaLoHago")}
                      </ToggleButton>
                      <ToggleButton value="wanted" sx={{ textTransform: "none", py: 0.25 }}>
                        {t("voluntariado.huella.quiero")}
                      </ToggleButton>
                    </ToggleButtonGroup>
                  </Box>
                );
              })}
            </Box>
          </Box>
        ))}
      </Box>
      <Typography role="status" variant="body2" color="error" sx={{ mt: 1, minHeight: "1.5em" }}>
        {failed ? t("voluntariado.huella.error") : ""}
      </Typography>
      <Typography variant="caption" color="text.secondary" component="p">
        {t("voluntariado.huella.privacidad")}
      </Typography>
    </LandingSection>
  );
}

/** RF-49 (Voluntariado, fase 2): "Tu casa y tu coche". La letra del certificado y la etiqueta, con qué significan y qué hacer. */
export function HomeAndCarSection({ footprint, onSave }: { footprint: FootprintChoice; onSave: (next: FootprintChoice) => Promise<boolean> }) {
  const { t } = useTranslation();
  const { failed, save } = useSaver(onSave);

  return (
    <LandingSection icon={DirectionsCarOutlinedIcon} title={t("voluntariado.casaCoche.titulo")} intro={t("voluntariado.casaCoche.intro")}>
      <Typography id="huella-casa" variant="subtitle2" component="p" sx={{ mb: 1 }}>
        {t("voluntariado.casaCoche.casaPregunta")}
      </Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        color="secondary"
        value={footprint.homeRating ?? null}
        aria-labelledby="huella-casa"
        onChange={(_, homeRating: HomeRating | null) => homeRating && void save({ ...footprint, homeRating })}
        sx={{ flexWrap: "wrap" }}
      >
        {HOME_RATINGS.map((rating) => (
          <ToggleButton key={rating} value={rating} sx={{ textTransform: "none", px: 1.75 }}>
            {rating === "unknown" ? t("voluntariado.casaCoche.noLoSe") : rating}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {footprint.homeRating && (
        <Alert severity="info" sx={{ mt: 1.5 }}>
          {t(`voluntariado.casaCoche.casaConsejos.${homeAdvice(footprint.homeRating)}`)}
        </Alert>
      )}
      <Box sx={{ mt: 1 }}>
        <OutLink href={footprintLink("idae").url} label={t("voluntariado.casaCoche.ayudas")} />
      </Box>

      <Typography id="huella-coche" variant="subtitle2" component="p" sx={{ mt: 3, mb: 1 }}>
        {t("voluntariado.casaCoche.cochePregunta")}
      </Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        color="secondary"
        value={footprint.carLabel ?? null}
        aria-labelledby="huella-coche"
        onChange={(_, carLabel: CarLabel | null) => carLabel && void save({ ...footprint, carLabel })}
        sx={{ flexWrap: "wrap" }}
      >
        {CAR_LABELS.map((label) => (
          <ToggleButton key={label} value={label} sx={{ textTransform: "none", px: 1.75 }}>
            {t(`voluntariado.casaCoche.etiquetas.${label}`)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {footprint.carLabel && (
        <Alert severity="info" sx={{ mt: 1.5 }}>
          {t(`voluntariado.casaCoche.cocheConsejos.${footprint.carLabel}`)}
        </Alert>
      )}
      {footprint.carLabel !== "noCar" && (
        <Box sx={{ mt: 1, display: "flex", gap: { xs: 1, sm: 3 }, flexDirection: { xs: "column", sm: "row" } }}>
          <OutLink href={footprintLink("dgt").url} label={t("voluntariado.casaCoche.dgt")} />
          <OutLink href={webSearchUrl(t("voluntariado.casaCoche.buscarZbe"))} label={t("voluntariado.casaCoche.zbe")} />
        </Box>
      )}
      <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1 }}>
        {t("voluntariado.casaCoche.otrosPaises")}
      </Typography>
      <Typography role="status" variant="body2" color="error" sx={{ mt: 1, minHeight: "1.5em" }}>
        {failed ? t("voluntariado.huella.error") : ""}
      </Typography>
    </LandingSection>
  );
}

/** RF-49 (Voluntariado, fase 2): "Lo que te puede afectar". Revisado a mano, con su fuente: sin noticias en directo (decisión del autor). */
export function AffectsYouSection() {
  const { t } = useTranslation();
  return (
    <LandingSection icon={GavelOutlinedIcon} title={t("voluntariado.teAfecta.titulo")} intro={t("voluntariado.teAfecta.intro")}>
      <InfoCardList>
        {VOLUNTEERING_CONTENT.affects.map(({ key, url }) => (
          <InfoCard key={key} title={t(`voluntariado.teAfecta.lista.${key}.titulo`)} footer={url ? <OutLink href={url} label={t("voluntariado.teAfecta.fuente")} /> : undefined}>
            {t(`voluntariado.teAfecta.lista.${key}.texto`)}
          </InfoCard>
        ))}
      </InfoCardList>
    </LandingSection>
  );
}
