import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import FavoriteBorderOutlinedIcon from "@mui/icons-material/FavoriteBorderOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import RedeemOutlinedIcon from "@mui/icons-material/RedeemOutlined";
import TravelExploreOutlinedIcon from "@mui/icons-material/TravelExploreOutlined";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { InfoCard, InfoCardList } from "@modules/categories/ui/landing/InfoCards";
import { type ExternalLink as ExternalSite, VOLUNTEERING_CONTENT } from "@modules/volunteering/domain/volunteeringContent";
import { CHOOSING_CHARITY_ANCHOR } from "./volunteeringAnchors";
import { NewTabNotice } from "@shared/ui/components/NewTabNotice";

/** Un sitio de fuera, en otra pestaña. */
function ExternalLink({ site, label }: { site: ExternalSite; label: string }) {
  return (
    <Link href={site.url} target="_blank" rel="noopener noreferrer" variant="body2" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, alignSelf: "flex-start" }}>
      {label}
      <OpenInNewIcon fontSize="inherit" aria-hidden />
      <NewTabNotice />
    </Link>
  );
}

/** RF-49 (Voluntariado): "Antes de ayudar". El altruismo, la dignidad de quien recibe la ayuda y el "volunturismo" (decisión del autor). */
export function BeforeYouHelpSection() {
  const { t } = useTranslation();
  return (
    <LandingSection icon={FavoriteBorderOutlinedIcon} title={t("voluntariado.antesTitulo")} intro={t("voluntariado.antesIntro")}>
      <InfoCardList>
        {VOLUNTEERING_CONTENT.beforeYouHelp.map((key) => (
          <InfoCard key={key} title={t(`voluntariado.antes.${key}.titulo`)}>
            {t(`voluntariado.antes.${key}.texto`)}
          </InfoCard>
        ))}
      </InfoCardList>
    </LandingSection>
  );
}

/** RF-49 (Voluntariado): "Dónde encontrar voluntariados". Buscadores, con Worldpackers explicado tal cual es. */
export function WhereToLookSection() {
  const { t } = useTranslation();
  return (
    <LandingSection icon={TravelExploreOutlinedIcon} title={t("voluntariado.donde.titulo")} intro={t("voluntariado.donde.intro")}>
      <InfoCardList>
        {VOLUNTEERING_CONTENT.platforms.map((site) => {
          const name = t(`voluntariado.donde.lista.${site.key}.nombre`);
          return (
            <InfoCard key={site.key} title={name} footer={<ExternalLink site={site} label={t("voluntariado.donde.abrir", { nombre: name })} />}>
              {t(`voluntariado.donde.lista.${site.key}.texto`)}
            </InfoCard>
          );
        })}
      </InfoCardList>
    </LandingSection>
  );
}

/** RF-49 (Voluntariado): "Cómo elegir una ONG". Sin recomendar ninguna: qué mirar y dónde comprobarlo. */
export function ChoosingCharitySection() {
  const { t } = useTranslation();
  return (
    <LandingSection id={CHOOSING_CHARITY_ANCHOR} icon={FactCheckOutlinedIcon} title={t("voluntariado.ong.titulo")} intro={t("voluntariado.ong.intro")}>
      <InfoCardList>
        {VOLUNTEERING_CONTENT.choosing.map((key) => (
          <InfoCard key={key} title={t(`voluntariado.ong.lista.${key}.titulo`)}>
            {t(`voluntariado.ong.lista.${key}.texto`)}
          </InfoCard>
        ))}
      </InfoCardList>
      <Typography variant="h3" sx={{ mt: 3, mb: 1 }}>
        {t("voluntariado.ong.comprobar")}
      </Typography>
      <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "flex", flexDirection: "column", gap: 1 }}>
        {VOLUNTEERING_CONTENT.checkers.map((site) => (
          <Box component="li" key={site.key} sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: { xs: 0, sm: 1 } }}>
            <ExternalLink site={site} label={t(`voluntariado.ong.verificadores.${site.key}.nombre`)} />
            <Typography variant="body2" color="text.secondary">
              {t(`voluntariado.ong.verificadores.${site.key}.texto`)}
            </Typography>
          </Box>
        ))}
      </Box>
    </LandingSection>
  );
}

/** RF-49 (Voluntariado): "Donar". Las formas habituales y lo que se desgrava en España. */
export function DonateSection() {
  const { t } = useTranslation();
  return (
    <LandingSection icon={RedeemOutlinedIcon} title={t("voluntariado.donar.titulo")} intro={t("voluntariado.donar.intro")}>
      <InfoCardList>
        {VOLUNTEERING_CONTENT.donations.map((key) => (
          <InfoCard key={key} title={t(`voluntariado.donar.lista.${key}.titulo`)}>
            {t(`voluntariado.donar.lista.${key}.texto`)}
          </InfoCard>
        ))}
      </InfoCardList>
    </LandingSection>
  );
}
