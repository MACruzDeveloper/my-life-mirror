import { useState } from "react";
import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { type LearningGoalDto, useLearningGoals } from "./learningQueries";
import { GoalForm } from "./GoalForm";
import { GoalList } from "./GoalList";

/**
 * RF-49 (Formación): "Tus retos de aprendizaje". Qué quieres aprender, para
 * cuándo y cómo vas; lo conseguido queda debajo como un logro. Privado: no va
 * a la IA ni se comparte.
 */
export function LearningGoalsSection() {
  const { t } = useTranslation();
  const goals = useLearningGoals();
  const [editing, setEditing] = useState<LearningGoalDto | undefined>();

  return (
    <LandingSection icon={FlagOutlinedIcon} title={t("formacion.titulo")} intro={t("formacion.intro")}>
      <Box sx={{ border: 1, borderColor: "divider", bgcolor: "background.paper", display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3, p: 2.5 }}>
        {/* Con `key`: al elegir otro reto para cambiar, el formulario empieza de cero. */}
        <GoalForm key={editing?.id ?? "new"} editing={editing} onDone={() => setEditing(undefined)} />
        {goals.isPending ? (
          <Box aria-hidden sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            {[0, 1, 2].map((row) => (
              <Skeleton key={row} variant="rectangular" height={40} />
            ))}
          </Box>
        ) : (
          <GoalList goals={Array.isArray(goals.data) ? goals.data : []} onEdit={setEditing} />
        )}
      </Box>
      <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1.5 }}>
        {t("formacion.privado")}
      </Typography>
    </LandingSection>
  );
}
