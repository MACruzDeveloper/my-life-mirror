import type { ReactNode } from "react";
import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import CelebrationOutlinedIcon from "@mui/icons-material/CelebrationOutlined";
import Diversity3OutlinedIcon from "@mui/icons-material/Diversity3Outlined";
import PetsOutlinedIcon from "@mui/icons-material/PetsOutlined";
import PhoneIcon from "@mui/icons-material/Phone";
import { Link as RouterLink } from "react-router";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { InfoCard, InfoCardList, MapsLink } from "@modules/categories/ui/landing/InfoCards";
import { FAMILY_CONTENT } from "@modules/family/domain/familyContent";
import { FAMILY_PETS_ANCHOR } from "./familyAnchors";

/**
 * RF-49 (Familia): "Familias de muchas formas". Para todo el mundo, sin
 * preguntar cómo es la de cada uno. Con la mediación, la terapia familiar y un
 * aviso fijo de violencia: no detecta ni pregunta nada (RES-09).
 */
export function FamilyShapesSection() {
  const { t } = useTranslation();
  return (
    <LandingSection icon={Diversity3OutlinedIcon} title={t("familia.formasTitulo")} intro={t("familia.formasIntro")}>
      <InfoCardList>
        {FAMILY_CONTENT.shapes.map((key) => (
          <InfoCard
            key={key}
            title={t(`familia.formas.${key}.titulo`)}
            // La crianza compartida lleva a Pareja (decisión del autor: mencionarla, sobre todo con hijos).
            footer={
              key === "crianzaCompartida" ? (
                <Link component={RouterLink} to="/categorias/pareja" variant="body2">
                  {t("familia.parejaEnlace")}
                </Link>
              ) : undefined
            }
          >
            {t(`familia.formas.${key}.texto`)}
          </InfoCard>
        ))}
      </InfoCardList>

      <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600, mt: 3, mb: 0.5 }}>
        {t("familia.ayudaTitulo")}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        {t("familia.ayudaTexto")}
      </Typography>
      <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
        <MapsLink query={t("familia.buscarMediacion")} label={t("familia.mediacionEnlace")} />
        <MapsLink query={t("familia.buscarTerapia")} label={t("familia.terapiaEnlace")} />
      </Box>
      <Alert severity="warning" sx={{ mt: 2 }}>
        <AlertTitle>{t("familia.violenciaTitulo")}</AlertTitle>
        {t("familia.violenciaTexto")}
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1.5 }}>
          <Button href="tel:016" variant="outlined" color="inherit" size="small" startIcon={<PhoneIcon />}>
            {t("familia.violencia016")}
          </Button>
          <Button href="tel:112" variant="outlined" color="inherit" size="small" startIcon={<PhoneIcon />}>
            {t("familia.violencia112")}
          </Button>
          <Button href="tel:900202010" variant="outlined" color="inherit" size="small" startIcon={<PhoneIcon />}>
            {t("familia.violenciaAnar")}
          </Button>
        </Box>
      </Alert>
    </LandingSection>
  );
}

/** RF-49 (Familia): los momentos del año, por tipo y no por religión, y "cuando las fiestas cuestan". */
export function FamilySeasonsSection() {
  const { t } = useTranslation();
  return (
    <LandingSection icon={CelebrationOutlinedIcon} title={t("familia.momentosTitulo")} intro={t("familia.momentosIntro")}>
      <InfoCardList>
        {FAMILY_CONTENT.seasons.map((key) => (
          <InfoCard key={key} title={t(`familia.momentos.${key}.titulo`)}>
            {t(`familia.momentos.${key}.texto`)}
          </InfoCard>
        ))}
      </InfoCardList>
      <Alert severity="info" icon={false} sx={{ mt: 2 }}>
        <AlertTitle>{t("familia.cuestanTitulo")}</AlertTitle>
        {t("familia.cuestanTexto")}
      </Alert>
    </LandingSection>
  );
}

/** RF-49 (Familia): las mascotas, para quien vive con una y para quien piensa en adoptar. */
export function FamilyPetsSection() {
  const { t } = useTranslation();
  const footers: Record<string, ReactNode> = {
    planes: <MapsLink query={t("familia.buscarMascotas")} label={t("familia.mascotasPlanesEnlace")} />,
    adoptar: (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
        <MapsLink query={t("familia.buscarProtectora")} label={t("familia.protectoraEnlace")} />
        <Link component={RouterLink} to="/categorias/voluntariado" variant="body2">
          {t("familia.voluntariadoEnlace")}
        </Link>
      </Box>
    ),
    vacaciones: <MapsLink query={t("familia.buscarCuidador")} label={t("familia.cuidadorEnlace")} />,
  };
  return (
    <LandingSection id={FAMILY_PETS_ANCHOR} icon={PetsOutlinedIcon} title={t("familia.mascotasTitulo")} intro={t("familia.mascotasIntro")}>
      <InfoCardList>
        {FAMILY_CONTENT.pets.map((key) => (
          <InfoCard key={key} title={t(`familia.mascotasBloque.${key}.titulo`)} footer={footers[key]}>
            {t(`familia.mascotasBloque.${key}.texto`)}
          </InfoCard>
        ))}
      </InfoCardList>
    </LandingSection>
  );
}
