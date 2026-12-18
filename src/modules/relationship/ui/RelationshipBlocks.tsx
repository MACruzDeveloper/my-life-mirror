import { type ElementType, type ReactNode, useState } from "react";
import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import HealingOutlinedIcon from "@mui/icons-material/HealingOutlined";
import SpaOutlinedIcon from "@mui/icons-material/SpaOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import PhoneIcon from "@mui/icons-material/Phone";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import PsychologyOutlinedIcon from "@mui/icons-material/PsychologyOutlined";
import SelfImprovementOutlinedIcon from "@mui/icons-material/SelfImprovementOutlined";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import VolunteerActivismOutlinedIcon from "@mui/icons-material/VolunteerActivismOutlined";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { STAGE_PLANS_ANCHOR } from "./relationshipAnchors";
import { mapsSearchUrl } from "@modules/adventure/domain/AdventureActivity";
import { RELATIONSHIP_CONTENT } from "@modules/relationship/domain/relationshipContent";
import {
  RELATIONSHIP_STAGES,
  type RelationshipStage,
  type RelationshipStatus,
  relationshipStage,
} from "@modules/relationship/domain/RelationshipProfile";

/**
 * RF-49 (Pareja): los bloques propios de cada situación. Con pareja: planes
 * para vuestra etapa, cuidar la relación y terapia de pareja. Sin pareja:
 * conocer gente (con su guía de seguridad), estar bien sin pareja y después de
 * una ruptura. "Prefiero no decirlo" enseña todos; sin responder, ninguno
 * (arriba se le pregunta). Intimidad, para todo el mundo. Solo informan: no guardan nada.
 */
export function RelationshipBlocks({
  status,
  sinceYear,
}: {
  status?: RelationshipStatus;
  sinceYear?: number;
}) {
  const partnered = status !== undefined && status !== "single";
  const single = status !== undefined && status !== "partnered";
  return (
    <>
      {/* Con otra etapa en el slider, los planes vuelven a seguirlo. */}
      {partnered && (
        <StagePlans key={stageOf(sinceYear)} sinceYear={sinceYear} />
      )}
      {partnered && <CareSection />}
      {partnered && <TherapySection />}
      {single && <MeetPeopleSection />}
      {single && <SingleWellSection />}
      {single && <BreakupSection />}
      <IntimacySection />
    </>
  );
}

/** Tarjetas de título y texto, de 1 a 3 columnas. */
function TipCards({ block, keys }: { block: string; keys: readonly string[] }) {
  const { t } = useTranslation();
  return (
    <Box
      component="ul"
      sx={{
        listStyle: "none",
        p: 0,
        m: 0,
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" },
        gap: 2,
      }}
    >
      {keys.map((key) => (
        <Card key={key} title={t(`relacion.${block}.${key}.titulo`)}>
          {t(`relacion.${block}.${key}.texto`)}
        </Card>
      ))}
    </Box>
  );
}

function Card({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Box
      component="li"
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 1,
        p: 2,
        border: 1,
        borderColor: "divider",
        borderRadius: 2,
        bgcolor: "background.paper",
      }}
    >
      <Typography variant="subtitle2" component="h3">
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
        {children}
      </Typography>
      {footer}
    </Box>
  );
}

function Section({
  icon,
  block,
  keys,
  children,
}: {
  icon: ElementType;
  block: string;
  keys?: readonly string[];
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <LandingSection
      icon={icon}
      title={t(`relacion.${block}Titulo`)}
      intro={t(`relacion.${block}Intro`)}
    >
      {keys && (
        <TipCards
          block={block === "bien" ? "bienSinPareja" : block}
          keys={keys}
        />
      )}
      {children}
    </LandingSection>
  );
}

function MapsLink({ query, label }: { query: string; label?: string }) {
  const { t } = useTranslation();
  return (
    <Link
      href={mapsSearchUrl(query)}
      target="_blank"
      rel="noopener noreferrer"
      variant="body2"
      aria-label={t("relacion.buscarEtiqueta", { busqueda: query })}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.5,
        alignSelf: "flex-start",
      }}
    >
      <PlaceOutlinedIcon fontSize="small" aria-hidden />
      {label ?? t("relacion.buscarCerca")}
    </Link>
  );
}

function stageOf(sinceYear?: number): RelationshipStage | "none" {
  return sinceYear !== undefined
    ? relationshipStage(sinceYear, new Date().getFullYear())
    : "none";
}

function StagePlans({ sinceYear }: { sinceYear?: number }) {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  // La de los años guardados; se pueden mirar las demás. Sin años, la primera.
  const [chosen, setChosen] = useState<RelationshipStage | null>(null);
  const stage =
    chosen ??
    (sinceYear !== undefined
      ? relationshipStage(sinceYear, currentYear)
      : "beginning");
  return (
    <Box id={STAGE_PLANS_ANCHOR} sx={{ scrollMarginTop: 72 }}>
      <LandingSection
        icon={EventAvailableOutlinedIcon}
        title={t("relacion.planesTitulo")}
        intro={t("relacion.planesIntro")}
      >
        <ToggleButtonGroup
          exclusive
          size="small"
          color="secondary"
          value={stage}
          aria-label={t("relacion.planesTitulo")}
          onChange={(_, next: RelationshipStage | null) =>
            next && setChosen(next)
          }
          sx={{ flexWrap: "wrap", mb: 2 }}
        >
          {RELATIONSHIP_STAGES.map((option) => (
            <ToggleButton
              key={option}
              value={option}
              sx={{
                textTransform: "none",
                px: 1.5,
                flexDirection: "column",
                alignItems: "flex-start",
                lineHeight: 1.3,
              }}
            >
              {t(`relacion.etapas.${option}`)}
              <Typography
                variant="caption"
                component="span"
                color="text.secondary"
              >
                {t(`relacion.etapasDescripcion.${option}`)}
              </Typography>
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <TipCards
          block={`planes.${stage}`}
          keys={RELATIONSHIP_CONTENT.stagePlans[stage]}
        />
      </LandingSection>
    </Box>
  );
}

function CareSection() {
  return (
    <Section
      icon={VolunteerActivismOutlinedIcon}
      block="cuidar"
      keys={RELATIONSHIP_CONTENT.care}
    />
  );
}

function TherapySection() {
  const { t } = useTranslation();
  return (
    <Section
      icon={PsychologyOutlinedIcon}
      block="terapia"
      keys={RELATIONSHIP_CONTENT.therapy}
    >
      <Box sx={{ mt: 2 }}>
        <MapsLink query={t("relacion.terapiaBusqueda")} />
      </Box>
      {/* Texto fijo para todo el mundo: no detecta ni pregunta nada (RES-09). */}
      <Alert severity="warning" sx={{ mt: 2 }}>
        <AlertTitle>{t("relacion.violenciaTitulo")}</AlertTitle>
        {t("relacion.violenciaTexto")}
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1.5 }}>
          <Button
            href="tel:016"
            variant="outlined"
            color="inherit"
            size="small"
            startIcon={<PhoneIcon />}
          >
            {t("relacion.violencia016")}
          </Button>
          <Button
            href="tel:112"
            variant="outlined"
            color="inherit"
            size="small"
            startIcon={<PhoneIcon />}
          >
            {t("relacion.violencia112")}
          </Button>
        </Box>
      </Alert>
    </Section>
  );
}

function MeetPeopleSection() {
  const { t } = useTranslation();
  return (
    <>
      <Section icon={PeopleAltOutlinedIcon} block="conocer">
        <Typography
          variant="subtitle1"
          component="h3"
          sx={{ fontWeight: 600, mb: 1 }}
        >
          {t("relacion.appsTitulo")}
        </Typography>
        <Box
          component="ul"
          aria-label={t("relacion.appsTitulo")}
          sx={{
            listStyle: "none",
            p: 0,
            m: 0,
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "1fr 1fr",
              md: "repeat(3, 1fr)",
            },
            gap: 2,
          }}
        >
          {RELATIONSHIP_CONTENT.datingApps.map((app) => {
            const name = t(`relacion.apps.${app.key}.titulo`);
            return (
              <Card
                key={app.key}
                title={name}
                footer={
                  <Link
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="body2"
                    aria-label={t("relacion.appsAbrir", { app: name })}
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.5,
                      alignSelf: "flex-start",
                    }}
                  >
                    {new URL(app.url).hostname.replace(/^www\./, "")}
                    <OpenInNewIcon sx={{ fontSize: 16 }} aria-hidden />
                  </Link>
                }
              >
                {t(`relacion.apps.${app.key}.texto`)}
              </Card>
            );
          })}
        </Box>
        <Typography
          variant="caption"
          color="text.secondary"
          component="p"
          sx={{ mt: 1 }}
        >
          {t("relacion.appsAviso")}
        </Typography>

        <Typography
          variant="subtitle1"
          component="h3"
          sx={{ fontWeight: 600, mt: 3, mb: 1 }}
        >
          {t("relacion.otrasFormasTitulo")}
        </Typography>
        <Box
          component="ul"
          sx={{
            listStyle: "none",
            p: 0,
            m: 0,
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
          }}
        >
          {RELATIONSHIP_CONTENT.meetPeople.map((way) => (
            <Card
              key={way.key}
              title={t(`relacion.formas.${way.key}.titulo`)}
              footer={
                way.mapsQuery ? (
                  <MapsLink query={t(`relacion.formas.${way.key}.buscar`)} />
                ) : way.link ? (
                  <Link
                    component={RouterLink}
                    to={way.link}
                    variant="body2"
                    sx={{ alignSelf: "flex-start" }}
                  >
                    {t("relacion.verAficiones")}
                  </Link>
                ) : undefined
              }
            >
              {t(`relacion.formas.${way.key}.texto`)}
            </Card>
          ))}
        </Box>
      </Section>
      <Section
        icon={ShieldOutlinedIcon}
        block="seguridad"
        keys={RELATIONSHIP_CONTENT.safety}
      />
    </>
  );
}

function SingleWellSection() {
  return (
    <Section
      icon={SelfImprovementOutlinedIcon}
      block="bien"
      keys={RELATIONSHIP_CONTENT.singleWell}
    />
  );
}

function BreakupSection() {
  const { t } = useTranslation();
  return (
    <Section
      icon={HealingOutlinedIcon}
      block="ruptura"
      keys={RELATIONSHIP_CONTENT.breakup}
    >
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        {t("relacion.rupturaAyuda")}
      </Typography>
    </Section>
  );
}

/** Con pareja o sin ella: el deseo, hablarlo, el consentimiento y la salud sexual. Texto educativo, sin imágenes; nunca guarda nada. */
function IntimacySection() {
  const { t } = useTranslation();
  return (
    <Section
      icon={SpaOutlinedIcon}
      block="intimidad"
      keys={RELATIONSHIP_CONTENT.intimacy}
    >
      <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap", mt: 2 }}>
        <MapsLink
          query={t("relacion.intimidadBuscarSexologia")}
          label={t("relacion.intimidadSexologiaEnlace")}
        />
        <MapsLink
          query={t("relacion.intimidadBuscarSalud")}
          label={t("relacion.intimidadSaludEnlace")}
        />
      </Box>
    </Section>
  );
}
