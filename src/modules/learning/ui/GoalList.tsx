import { useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import EmojiEventsOutlinedIcon from "@mui/icons-material/EmojiEventsOutlined";
import { useTranslation } from "react-i18next";
import { dayFromToday, formatDay } from "@modules/recommendations/ui/planDates";
import { type LearningGoalDto, useLearningGoalActions } from "./learningQueries";

/** Días de `from` a `to`, dos días "AAAA-MM-DD" (negativo si `to` ya pasó). */
function daysBetween(from: string, to: string): number {
  const utc = (day: string) => Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10)));
  return Math.round((utc(to) - utc(from)) / 86_400_000);
}

/**
 * Los retos: arriba los abiertos (en marcha primero, y por fecha, la más cercana
 * antes); debajo, lo conseguido, lo último primero. Una fecha pasada se dice
 * sin reproches: solo es un dato para ponerle otra.
 */
export function GoalList({ goals, onEdit }: { goals: LearningGoalDto[]; onEdit: (goal: LearningGoalDto) => void }) {
  const { t } = useTranslation();
  const { deleteGoal, updateGoal } = useLearningGoalActions();
  const [failed, setFailed] = useState(false);
  const open = goals
    .filter((goal) => goal.status !== "achieved")
    .sort((a, b) => Number(b.status === "inProgress") - Number(a.status === "inProgress") || (a.dueOn ?? "9999").localeCompare(b.dueOn ?? "9999"));
  const achieved = goals.filter((goal) => goal.status === "achieved").sort((a, b) => (b.achievedOn ?? "").localeCompare(a.achievedOn ?? ""));

  const report = (done: Promise<boolean>) => void done.then((ok) => setFailed(!ok));
  const achieve = (goal: LearningGoalDto) => report(updateGoal(goal.id, { kind: goal.kind, title: goal.title, status: "achieved", ...(goal.dueOn ? { dueOn: goal.dueOn } : {}) }));
  const actions = (goal: LearningGoalDto) => (
    <>
      {goal.status !== "achieved" && (
        <IconButton size="small" aria-label={t("formacion.conseguir", { titulo: goal.title })} onClick={() => achieve(goal)}>
          <EmojiEventsOutlinedIcon fontSize="small" />
        </IconButton>
      )}
      <IconButton size="small" aria-label={t("formacion.editar", { titulo: goal.title })} onClick={() => onEdit(goal)}>
        <EditOutlinedIcon fontSize="small" />
      </IconButton>
      <IconButton size="small" aria-label={t("formacion.borrar", { titulo: goal.title })} onClick={() => report(deleteGoal(goal.id))}>
        <DeleteOutlinedIcon fontSize="small" />
      </IconButton>
    </>
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      <Box>
        <Typography variant="subtitle2" component="h3" sx={{ mb: 1 }}>
          {t("formacion.abiertos")}
        </Typography>
        {open.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {t("formacion.ninguno")}
          </Typography>
        ) : (
          <GoalRows goals={open} actions={actions} />
        )}
      </Box>
      {achieved.length > 0 && (
        <Box>
          <Typography variant="subtitle2" component="h3" sx={{ mb: 1 }}>
            {t("formacion.conseguidos")}
          </Typography>
          <GoalRows goals={achieved} actions={actions} />
        </Box>
      )}
      {failed && (
        <Typography variant="body2" color="error" role="alert">
          {t("formacion.errores.guardar")}
        </Typography>
      )}
    </Box>
  );
}

function GoalRows({ goals, actions }: { goals: LearningGoalDto[]; actions: (goal: LearningGoalDto) => React.ReactNode }) {
  return (
    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 1 }}>
      {goals.map((goal) => (
        <Box component="li" key={goal.id} sx={{ display: "flex", alignItems: "center", gap: 0.5, borderLeft: 3, borderColor: goal.status === "inProgress" ? "secondary.main" : "divider", pl: 1.5 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
              {goal.title}
            </Typography>
            <GoalDetails goal={goal} />
          </Box>
          {actions(goal)}
        </Box>
      ))}
    </Box>
  );
}

function GoalDetails({ goal }: { goal: LearningGoalDto }) {
  const { t, i18n } = useTranslation();
  const parts = [t(`formacion.tipos.${goal.kind}`)];
  if (goal.status === "achieved" && goal.achievedOn) {
    parts.push(t("formacion.conseguidoEl", { fecha: formatDay(goal.achievedOn, i18n.language) }));
  } else {
    parts.push(t(`formacion.estados.${goal.status}`));
    if (goal.dueOn) {
      const days = daysBetween(dayFromToday(0), goal.dueOn);
      const left = days === 0 ? t("formacion.plazo.hoy") : days > 0 ? t("formacion.plazo.faltan", { count: days }) : t("formacion.plazo.paso", { count: -days });
      parts.push(formatDay(goal.dueOn, i18n.language), left);
    }
  }
  return (
    <Typography variant="caption" color="text.secondary" component="p">
      {parts.join(" · ")}
    </Typography>
  );
}
