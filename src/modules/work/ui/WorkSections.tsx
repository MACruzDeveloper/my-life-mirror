import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Link from "@mui/material/Link";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import BalanceOutlinedIcon from "@mui/icons-material/BalanceOutlined";
import CheckOutlinedIcon from "@mui/icons-material/CheckOutlined";
import GavelOutlinedIcon from "@mui/icons-material/GavelOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import TimelineOutlinedIcon from "@mui/icons-material/TimelineOutlined";
import TrendingUpOutlinedIcon from "@mui/icons-material/TrendingUpOutlined";
import TravelExploreOutlinedIcon from "@mui/icons-material/TravelExploreOutlined";
import WorkOutlineOutlinedIcon from "@mui/icons-material/WorkOutlineOutlined";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { InfoCard, InfoCardList } from "@modules/categories/ui/landing/InfoCards";
import { type ChoiceEffect, ChoiceFeedback } from "@modules/categories/ui/landing/ChoiceFeedback";
import { categoryIcon } from "@modules/categories/ui/categoryIcons";
import { useCategoryLabel } from "@modules/categories/ui/categoryLabels";
import { useCategoryLabelsQuery } from "@modules/categories/ui/queries";
import { aiTabLink } from "@modules/technology/ui/technologyAnchors";
import { DREAM_JOBS, FUTURE_DIRECTIONS, type FutureDirection, type FuturePlan, HORIZONS, type Horizon, MAX_FUTURE_NOTE_LENGTH, WORK_STATUSES, type WorkStatus, hasJob } from "@modules/work/domain/WorkProfile";
import { type WorkCard, WORK_CONTENT, workLink } from "@modules/work/domain/workContent";
import { WORK_ANCHORS, workBlockOrder } from "./workAnchors";
import type { WorkChoice } from "./workQueries";

/** Si una tarjeta es para esta situación: con trabajo, sin él, solo autónomos o para todo el mundo. */
function isFor(card: WorkCard, status: WorkStatus | undefined): boolean {
  if (card.for === undefined) return true;
  if (card.for === "selfEmployed") return status === "selfEmployed";
  return (card.for === "withJob") === hasJob(status);
}

/** Las variantes de texto de un bloque: con trabajo o sin él. */
function variantOf(status: WorkStatus | undefined) {
  return hasJob(status) ? "conTrabajo" : "sinTrabajo";
}

/** Los enlaces oficiales de una tarjeta, en otra pestaña. */
function CardLinks({ keys }: { keys: readonly string[] }) {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
      {keys.map(workLink).map((link) => (
        <Link key={link.key} href={link.url} target="_blank" rel="noopener noreferrer" variant="body2" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
          {t(`trabajo.enlaces.${link.key}`)}
          <OpenInNewIcon sx={{ fontSize: 16 }} aria-hidden />
        </Link>
      ))}
    </Box>
  );
}

/** Las tarjetas de un bloque que tocan a esta situación. La de la IA lleva a su pestaña en Tecnología. */
function Cards({ block, status }: { block: "search" | "balance" | "rights" | "grow"; status: WorkStatus | undefined }) {
  const { t } = useTranslation();
  return (
    <InfoCardList>
      {WORK_CONTENT[block]
        .filter((card) => isFor(card, status))
        .map(({ key, links = [] }) => (
          <InfoCard
            key={key}
            title={t(`trabajo.${block}.lista.${key}.titulo`)}
            footer={
              key === "ai" ? (
                <Link component={RouterLink} to={aiTabLink("trabajo")} variant="body2" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
                  {t("trabajo.search.verIA")}
                  <ArrowForwardIcon sx={{ fontSize: 16 }} aria-hidden />
                </Link>
              ) : links.length > 0 ? (
                <CardLinks keys={links} />
              ) : undefined
            }
          >
            {t(`trabajo.${block}.lista.${key}.texto`)}
          </InfoCard>
        ))}
    </InfoCardList>
  );
}

/** A qué bloque lleva cada respuesta: buscando o estudiando, a buscar trabajo; si no, al equilibrio. */
function targetOf(status: WorkStatus): string {
  return status === "jobSeeking" || status === "studying" ? WORK_ANCHORS.search : WORK_ANCHORS.balance;
}

/**
 * RF-49 (Trabajo): «Tu situación». De una lista, sin texto libre; decide qué
 * variante de cada bloque se ve y en qué orden. Nunca la empresa ni el sueldo.
 */
export function WorkSituationSection({ choice, onChoose }: { choice: WorkChoice; onChoose: (next: WorkChoice) => Promise<boolean> }) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);
  const [effect, setEffect] = useState<ChoiceEffect | null>(null);

  async function choose(status: WorkStatus) {
    setFailed(false);
    const saved = await onChoose({ ...choice, status });
    setFailed(!saved);
    setEffect(saved ? { message: t(`trabajo.situacion.efectos.${status}`), target: targetOf(status), linkLabel: t("trabajo.situacion.verlo") } : null);
  }

  return (
    <LandingSection icon={WorkOutlineOutlinedIcon} title={t("trabajo.situacion.titulo")} intro={t("trabajo.situacion.intro")}>
      <ToggleButtonGroup
        exclusive
        size="small"
        color="secondary"
        value={choice.status ?? null}
        aria-label={t("trabajo.situacion.titulo")}
        // Pulsar la que ya está elegida no la quita.
        onChange={(_, status: WorkStatus | null) => status && void choose(status)}
        sx={{ flexWrap: "wrap" }}
      >
        {WORK_STATUSES.map((status) => (
          <ToggleButton key={status} value={status} sx={{ textTransform: "none", px: 2 }}>
            {t(`trabajo.situacion.opciones.${status}`)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <ChoiceFeedback failed={failed} errorText={t("trabajo.error")} effect={effect} />
    </LandingSection>
  );
}

/** RF-49 (Trabajo): buscar trabajo; con trabajo, «¿Pensando en cambiar?». */
export function JobSearchSection({ status }: { status: WorkStatus | undefined }) {
  const { t } = useTranslation();
  const variant = variantOf(status);
  return (
    <LandingSection id={WORK_ANCHORS.search} icon={TravelExploreOutlinedIcon} title={t(`trabajo.search.titulo.${variant}`)} intro={t(`trabajo.search.intro.${variant}`)}>
      <Cards block="search" status={status} />
    </LandingSection>
  );
}

/** RF-49 (Trabajo): con trabajo, el equilibrio y la desconexión; sin él, cuidarse en esta etapa. */
export function BalanceSection({ status }: { status: WorkStatus | undefined }) {
  const { t } = useTranslation();
  const variant = variantOf(status);
  return (
    <LandingSection id={WORK_ANCHORS.balance} icon={BalanceOutlinedIcon} title={t(`trabajo.balance.titulo.${variant}`)} intro={t(`trabajo.balance.intro.${variant}`)}>
      <Cards block="balance" status={status} />
    </LandingSection>
  );
}

/** RF-49 (Trabajo): tus derechos, con trabajo o sin él. Fuentes oficiales de España. */
export function RightsSection({ status }: { status: WorkStatus | undefined }) {
  const { t } = useTranslation();
  return (
    <LandingSection id={WORK_ANCHORS.rights} icon={GavelOutlinedIcon} title={t("trabajo.rights.titulo")} intro={t(`trabajo.rights.intro.${variantOf(status)}`)}>
      <Cards block="rights" status={status} />
      <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 2 }}>
        {t("trabajo.rights.otrosPaises")}
      </Typography>
    </LandingSection>
  );
}

/** RF-49 (Trabajo, fase 2): crecer donde estás o cambiar: formación pagada, acreditar lo que sabes y emprender. */
export function GrowSection({ status }: { status: WorkStatus | undefined }) {
  const { t } = useTranslation();
  return (
    <LandingSection id={WORK_ANCHORS.grow} icon={TrendingUpOutlinedIcon} title={t("trabajo.grow.titulo")} intro={t(`trabajo.grow.intro.${variantOf(status)}`)}>
      <Cards block="grow" status={status} />
    </LandingSection>
  );
}

/**
 * RF-49 (Trabajo): «¿Dónde te ves?». A 5, 10 y 20 años: hacia dónde (de una
 * lista) y una nota corta, solo para la persona. Con cada dirección, un consejo
 * para empezar hoy. Se guarda al pulsar Guardar.
 */
export function FutureSection({ choice, onChoose }: { choice: WorkChoice; onChoose: (next: WorkChoice) => Promise<boolean> }) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<WorkChoice["future"] | null>(null);
  const [status, setStatus] = useState<"saved" | "failed" | null>(null);
  const future = draft ?? choice.future;

  function change(horizon: Horizon, plan: FuturePlan) {
    setDraft({ ...future, [horizon]: plan });
    setStatus(null);
  }

  async function save() {
    const ok = await onChoose({ ...choice, future });
    if (ok) setDraft(null);
    setStatus(ok ? "saved" : "failed");
  }

  return (
    <LandingSection id={WORK_ANCHORS.future} icon={TimelineOutlinedIcon} title={t("trabajo.futuro.titulo")} intro={t("trabajo.futuro.intro")}>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {HORIZONS.map((horizon) => {
          const plan = future[horizon] ?? {};
          const labelId = `trabajo-futuro-${horizon}`;
          return (
            <Box key={horizon} component="section" aria-labelledby={labelId} sx={{ p: 2, border: 1, borderColor: "divider", borderLeft: 4, borderLeftColor: "secondary.main", borderRadius: 2, bgcolor: "background.paper" }}>
              <Typography id={labelId} variant="subtitle1" component="h3" sx={{ mb: 1 }}>
                {t(`trabajo.futuro.plazos.${horizon}`)}
              </Typography>
              <ToggleButtonGroup
                exclusive
                size="small"
                color="secondary"
                value={plan.direction ?? null}
                aria-labelledby={labelId}
                onChange={(_, direction: FutureDirection | null) => change(horizon, { ...plan, direction: direction ?? undefined })}
                sx={{ flexWrap: "wrap" }}
              >
                {FUTURE_DIRECTIONS.map((direction) => (
                  <ToggleButton key={direction} value={direction} sx={{ textTransform: "none", px: 2 }}>
                    {t(`trabajo.futuro.direcciones.${direction}`)}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
              {plan.direction && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                  {t(`trabajo.futuro.consejos.${plan.direction}`)}
                </Typography>
              )}
              <TextField
                fullWidth
                size="small"
                label={t("trabajo.futuro.nota")}
                value={plan.note ?? ""}
                onChange={(event) => change(horizon, { ...plan, note: event.target.value })}
                slotProps={{ htmlInput: { maxLength: MAX_FUTURE_NOTE_LENGTH } }}
                sx={{ mt: 2 }}
              />
            </Box>
          );
        })}
      </Box>
      <Box sx={{ mt: 2, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2 }}>
        <Button variant="contained" color="secondary" disabled={draft === null} onClick={() => void save()}>
          {t("trabajo.futuro.guardar")}
        </Button>
        <Typography role="status" variant="body2" color={status === "failed" ? "error" : "text.secondary"}>
          {status === "saved" ? t("trabajo.futuro.guardado") : status === "failed" ? t("trabajo.error") : ""}
        </Typography>
      </Box>
    </LandingSection>
  );
}

/**
 * RF-49 (Trabajo): «Tu trabajo soñado». Casi nunca se alcanza, pero se puede
 * acercar: con cada sueño, tres pasos pequeños, cada uno en otra página de la
 * app (curados, CAT-01; nunca texto de la IA).
 */
export function DreamJobSection({ choice, onChoose }: { choice: WorkChoice; onChoose: (next: WorkChoice) => Promise<boolean> }) {
  const { t } = useTranslation();
  const labels = useCategoryLabelsQuery().data;
  const { categoryLabel } = useCategoryLabel();
  const [failed, setFailed] = useState(false);
  const dream = DREAM_JOBS.find((job) => job.key === choice.dreamJob);

  function pageName(key: string): string {
    return categoryLabel((Array.isArray(labels) ? labels : []).find((label) => label.key === key && !label.retired)?.catalogId).name;
  }

  async function choose(key: string) {
    const next: WorkChoice = { ...choice, dreamJob: key === choice.dreamJob ? undefined : key };
    if (!next.dreamJob) delete next.dreamJob;
    setFailed(false);
    setFailed(!(await onChoose(next)));
  }

  return (
    <LandingSection id={WORK_ANCHORS.dream} icon={AutoAwesomeOutlinedIcon} title={t("trabajo.sueno.titulo")} intro={t("trabajo.sueno.intro")}>
      <Box component="ul" aria-label={t("trabajo.sueno.titulo")} sx={{ listStyle: "none", p: 0, m: 0, display: "flex", flexWrap: "wrap", gap: 1 }}>
        {DREAM_JOBS.map(({ key }) => {
          const on = key === choice.dreamJob;
          return (
            <li key={key}>
              <Chip
                component="button"
                aria-pressed={on}
                label={t(`trabajo.sueno.lista.${key}.nombre`)}
                icon={on ? <CheckOutlinedIcon /> : undefined}
                color={on ? "secondary" : "default"}
                variant={on ? "filled" : "outlined"}
                onClick={() => void choose(key)}
              />
            </li>
          );
        })}
      </Box>
      {failed && (
        <Typography role="status" variant="body2" color="error" sx={{ mt: 1 }}>
          {t("trabajo.error")}
        </Typography>
      )}
      {dream && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle1" component="h3" sx={{ mb: 1.5 }}>
            {t("trabajo.sueno.pasosTitulo", { sueno: t(`trabajo.sueno.lista.${dream.key}.nombre`) })}
          </Typography>
          <Box component="ol" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 2 }}>
            {dream.steps.map((page, index) => {
              const Icon = categoryIcon(page);
              const name = pageName(page);
              return (
                <Box component="li" key={index} sx={{ display: "flex", flexDirection: "column", gap: 1, p: 2, border: 1, borderColor: "divider", borderRadius: 2, bgcolor: "background.paper" }}>
                  <Typography variant="body2">{t(`trabajo.sueno.lista.${dream.key}.pasos.${index}`)}</Typography>
                  {name && (
                    <Link component={RouterLink} to={`/categorias/${page}`} variant="body2" sx={{ mt: "auto", display: "inline-flex", alignItems: "center", gap: 0.5 }}>
                      <Icon sx={{ fontSize: 18 }} aria-hidden />
                      {t("trabajo.sueno.verEn", { pagina: name })}
                    </Link>
                  )}
                </Box>
              );
            })}
          </Box>
        </Box>
      )}
    </LandingSection>
  );
}

/** RF-49 (Trabajo): los bloques de debajo de «Tu situación», en el orden que le toca. */
export function WorkBlocks({ choice, onChoose }: { choice: WorkChoice; onChoose: (next: WorkChoice) => Promise<boolean> }) {
  return (
    <>
      {workBlockOrder(choice.status).map((block) =>
        block === "search" ? (
          <JobSearchSection key={block} status={choice.status} />
        ) : block === "balance" ? (
          <BalanceSection key={block} status={choice.status} />
        ) : block === "rights" ? (
          <RightsSection key={block} status={choice.status} />
        ) : block === "grow" ? (
          <GrowSection key={block} status={choice.status} />
        ) : block === "future" ? (
          <FutureSection key={block} choice={choice} onChoose={onChoose} />
        ) : (
          <DreamJobSection key={block} choice={choice} onChoose={onChoose} />
        ),
      )}
    </>
  );
}
