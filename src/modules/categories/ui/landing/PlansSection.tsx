import { type ReactNode, useId, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import LightbulbOutlinedIcon from "@mui/icons-material/LightbulbOutlined";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { useDecisions } from "@modules/decisions/ui/queries";
import { UpcomingList } from "@modules/agenda/ui/UpcomingList";
import { agendaItems } from "@modules/agenda/ui/calendarMonth";
import { useEventActions, useEvents } from "@modules/agenda/ui/queries";
import { IDEA_MOMENTS, type IdeaAudience, type IdeaMoment, plannedIdeasFor } from "@modules/recommendations/domain/plannedIdeas";
import { useIdeaReactions } from "@modules/recommendations/ui/ideaReactions";
import { dayFromToday, formatDay } from "@modules/recommendations/ui/planDates";
import type { CategoryDto } from "../queries";
import type { CategoryPageKey } from "../categoryPages";
import { LandingSection } from "./LandingSection";

const MAX_UPCOMING = 3;
const DAY_MS = 86_400_000;

/** El día que se propone al apuntar la idea: hoy, o el sábado (si ya es fin de semana, hoy). Las vacaciones las sabe la persona. */
function suggestedDay(moment: IdeaMoment): string {
  if (moment === "holidays") return "";
  const weekday = new Date().getDay();
  return dayFromToday(moment === "today" || weekday === 0 ? 0 : 6 - weekday);
}

/**
 * RF-49: una idea para hoy, el fin de semana o las vacaciones y, al lado, los
 * próximos planes de la categoría: apuntar la idea en el calendario la lleva ahí.
 */
export function PlansSection({ categoryKey, category, categoryName, audience }: { categoryKey: CategoryPageKey; category?: CategoryDto; categoryName: string; audience?: IdeaAudience }) {
  const { t } = useTranslation();
  return (
    <LandingSection icon={LightbulbOutlinedIcon} title={t("ideasMomento.titulo")}>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "3fr 2fr" }, gap: 2 }}>
        <Panel>
          <PlannedIdea categoryKey={categoryKey} category={category} audience={audience} />
        </Panel>
        <NextPlans categoryId={category?.id} categoryName={categoryName} />
      </Box>
    </LandingSection>
  );
}

function Panel({ children, ...props }: { children: ReactNode; "aria-labelledby"?: string; component?: "section" }) {
  return (
    <Box {...props} sx={{ p: 2.5, border: 1, borderColor: "divider", bgcolor: "background.paper", minWidth: 0 }}>
      {children}
    </Box>
  );
}

function PlannedIdea({ categoryKey, category, audience }: { categoryKey: CategoryPageKey; category?: CategoryDto; audience?: IdeaAudience }) {
  const { t, i18n } = useTranslation();
  const { addEvent } = useEventActions();
  // Antes de tener la categoría y los eventos no se apunta: iría sin categoría, o la lista que está llegando taparía el nuevo.
  const ready = !useEvents().isPending && category !== undefined;
  const [moment, setMoment] = useState<IdeaMoment>("today");
  // La primera idea cambia cada día; "Otra idea" avanza desde ahí.
  const [position, setPosition] = useState(() => Math.floor(Date.now() / DAY_MS));
  const [day, setDay] = useState(() => suggestedDay("today"));
  // En una sensible sin activar (sin consentimiento), el plan se apunta sin decir de qué categoría es, como en el calendario.
  const eventCategories = category && !(category.isSensitiveData && category.status === "inactive") ? [category.id] : [];
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ addedFor?: string; failed?: boolean }>({});
  const ideas = plannedIdeasFor(categoryKey, moment, category?.difficultyTags ?? [], audience);
  const idea = ideas[position % ideas.length];

  function chooseMoment(next: IdeaMoment | null) {
    // Pulsar la que ya está elegida no la quita.
    if (!next) return;
    setMoment(next);
    setDay(suggestedDay(next));
    setResult({});
  }

  async function handleSubmit(submitEvent: React.FormEvent) {
    submitEvent.preventDefault();
    setSending(true);
    const added = await addEvent({ title: t(`ideasMomento.ideas.${idea}.titulo`), day, categoryIds: eventCategories });
    setSending(false);
    setResult(added ? { addedFor: day } : { failed: true });
  }

  return (
    <>
      <ToggleButtonGroup exclusive size="small" value={moment} onChange={(_, next: IdeaMoment | null) => chooseMoment(next)} aria-label={t("ideasMomento.titulo")} sx={{ flexWrap: "wrap" }}>
        {IDEA_MOMENTS.map((option) => (
          <ToggleButton key={option} value={option} sx={{ px: 1.5 }}>
            {t(`ideasMomento.momentos.${option}`)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {/* Alto para tres líneas: al cambiar de idea, los botones no se mueven. */}
      <Typography aria-live="polite" sx={{ my: 2, minHeight: { xs: "6.2em", sm: "4.2em" }, typography: "quote", color: "primary.main" }}>
        {t(`ideasMomento.ideas.${idea}.texto`)}
      </Typography>
      <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5 }}>
        <TextField
          type="date"
          size="small"
          label={t("ideasMomento.dia")}
          value={day}
          onChange={(changeEvent) => setDay(changeEvent.target.value)}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: dayFromToday(0), max: dayFromToday(730) } }}
          sx={{ width: 170 }}
        />
        <Button type="submit" variant="contained" color="secondary" disabled={!ready || !day || sending}>
          {t("ideasMomento.apuntar")}
        </Button>
        {ideas.length > 1 && (
          <Button
            onClick={() => {
              setPosition((current) => current + 1);
              setResult({});
            }}
          >
            {t("ideasMomento.otra")}
          </Button>
        )}
      </Box>
      <Typography role="status" variant="body2" color={result.failed ? "error" : "text.secondary"} sx={{ mt: 1, minHeight: "1.5em" }}>
        {result.addedFor && t("ideasMomento.apuntada", { fecha: formatDay(result.addedFor, i18n.language) })}
        {result.failed && t("calendario.error")}
      </Typography>
      <Typography variant="caption" color="text.secondary" component="p">
        {t("recomendaciones.aviso")}
      </Typography>
    </>
  );
}

function NextPlans({ categoryId, categoryName }: { categoryId?: string; categoryName: string }) {
  const { t } = useTranslation();
  const titleId = useId();
  const events = useEvents().data;
  const reactions = useIdeaReactions().data;
  // RF-51: las decisiones de esta categoría; sus revisiones pendientes cuentan como planes.
  const decisions = (useDecisions().data ?? []).filter((decision) => categoryId !== undefined && decision.categoryId === categoryId);
  const today = dayFromToday(0);
  const items = agendaItems(Array.isArray(events) ? events : [], Array.isArray(reactions) ? reactions : [], decisions)
    .filter((item) => item.day >= today && categoryId !== undefined && (item.kind === "event" ? item.event.categoryIds?.includes(categoryId) : item.kind === "decision" || item.idea.categoryId === categoryId))
    .slice(0, MAX_UPCOMING);

  return (
    <Panel component="section" aria-labelledby={titleId}>
      <Typography id={titleId} variant="h3">
        {t("proximosPlanes.titulo")}
      </Typography>
      {items.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {t("proximosPlanes.ninguno")}
        </Typography>
      ) : (
        <UpcomingList items={items} categoryNameOf={() => categoryName} />
      )}
      {decisions.length > 0 && (
        <Link component={RouterLink} to="/perfil/resultados#decisiones" variant="body2" sx={{ display: "block", mt: 1 }}>
          {t("decisiones.enlaceCategoria", { count: decisions.length, categoria: categoryName })}
        </Link>
      )}
    </Panel>
  );
}
