import { useState } from "react";
import { Link as RouterLink } from "react-router";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import CheckIcon from "@mui/icons-material/Check";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import { useTranslation } from "react-i18next";
import { useProfile } from "@modules/accounts/ui/queries";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { type LearningSuggestion, learningSuggestionsFor } from "@modules/learning/domain/learningSuggestions";
import { useLearningGoalActions, useLearningGoals } from "./learningQueries";

/**
 * RF-49 (Formación): "Ideas para formarte". Si el perfil tiene profesión (RF-46),
 * primero lo que suele servir en ella; siempre, lo que le sirve a cualquiera.
 * La profesión solo ordena lo que se enseña en esta pantalla: no sale de ella.
 */
export function SuggestionsSection() {
  const { t } = useTranslation();
  const occupation = useProfile().data?.occupation;
  const { forOccupation, forEveryone } = learningSuggestionsFor(occupation);

  return (
    <LandingSection icon={SchoolOutlinedIcon} title={t("formacion.sugerencias.titulo")} intro={t("formacion.sugerencias.intro")}>
      {forOccupation.length > 0 && <SuggestionGroup title={t("formacion.sugerencias.paraTi", { profesion: t(`perfil.ocupaciones.${occupation}`) })} suggestions={forOccupation} />}
      <SuggestionGroup title={t("formacion.sugerencias.paraTodos")} suggestions={forEveryone} />
      {!occupation && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          {t("formacion.sugerencias.sinProfesion")}{" "}
          <Link component={RouterLink} to="/perfil">
            {t("formacion.sugerencias.irAlPerfil")}
          </Link>
        </Typography>
      )}
    </LandingSection>
  );
}

function SuggestionGroup({ title, suggestions }: { title: string; suggestions: LearningSuggestion[] }) {
  return (
    <Box sx={{ mb: 2.5 }}>
      <Typography variant="subtitle2" component="h3" sx={{ mb: 1 }}>
        {title}
      </Typography>
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" }, gap: 1.5 }}>
        {suggestions.map((suggestion) => (
          <SuggestionCard key={suggestion.key} suggestion={suggestion} />
        ))}
      </Box>
    </Box>
  );
}

function SuggestionCard({ suggestion }: { suggestion: LearningSuggestion }) {
  const { t } = useTranslation();
  const goals = useLearningGoals().data;
  const { addGoal } = useLearningGoalActions();
  const [sending, setSending] = useState(false);
  const title = t(`formacion.sugerencias.temas.${suggestion.key}.titulo`);
  // Ya apuntada si hay un reto con el mismo título (aunque la persona lo haya puesto ella).
  const added = Array.isArray(goals) && goals.some((goal) => goal.title.toLocaleLowerCase() === title.toLocaleLowerCase());

  async function handleAdd() {
    setSending(true);
    await addGoal({ kind: suggestion.kind, title, status: "pending" });
    setSending(false);
  }

  return (
    <Box component="li" sx={{ p: 2, border: 1, borderColor: "divider", bgcolor: "background.paper", display: "flex", flexDirection: "column", gap: 1 }}>
      <Typography variant="body1" component="h4" sx={{ fontWeight: 600 }}>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
        {t(`formacion.sugerencias.temas.${suggestion.key}.texto`)}
      </Typography>
      {added ? (
        <Typography variant="body2" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <CheckIcon fontSize="small" />
          {t("formacion.sugerencias.apuntado")}
        </Typography>
      ) : (
        <Button size="small" variant="outlined" color="secondary" onClick={() => void handleAdd()} disabled={sending || goals === undefined} aria-label={`${t("formacion.sugerencias.apuntar")}: ${title}`} sx={{ alignSelf: "flex-start" }}>
          {t("formacion.sugerencias.apuntar")}
        </Button>
      )}
    </Box>
  );
}
