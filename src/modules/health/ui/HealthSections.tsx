import { useState } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import CheckOutlinedIcon from "@mui/icons-material/CheckOutlined";
import ChecklistIcon from "@mui/icons-material/Checklist";
import FavoriteBorderOutlinedIcon from "@mui/icons-material/FavoriteBorderOutlined";
import LocalHospitalOutlinedIcon from "@mui/icons-material/LocalHospitalOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { InfoCard, InfoCardList, MapsLink } from "@modules/categories/ui/landing/InfoCards";
import { type ChoiceEffect, ChoiceFeedback, type ChoiceOutcome } from "@modules/categories/ui/landing/ChoiceFeedback";
import { ActivateFirst } from "@modules/agenda/ui/favorites/ActivateFirst";
import { HelpLink } from "@shared/ui/components/HelpLink";
import { HEALTH_HABITS, type HabitKind } from "@modules/health/domain/HealthHabits";
import { HEALTH_CONTENT, healthLink } from "@modules/health/domain/healthContent";
import type { HealthHabitsChoice } from "./healthQueries";
import { NewTabNotice } from "@shared/ui/components/NewTabNotice";

const START_ANCHOR = "salud-empezar";

/** Un enlace a otra web, en otra pestaña; con teléfono, también el botón de llamar. */
function HealthLinks({ keys }: { keys: readonly string[] }) {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
      {keys.map(healthLink).map((link) => (
        <Box key={link.key} sx={{ display: "flex", flexWrap: "wrap", columnGap: 2, rowGap: 0.5 }}>
          <Link href={link.url} target="_blank" rel="noopener noreferrer" variant="body2" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
            {t(`salud.enlaces.${link.key}`)}
            <OpenInNewIcon fontSize="inherit" aria-hidden />
            <NewTabNotice />
          </Link>
          {link.phone && (
            <Link href={`tel:${link.phone}`} variant="body2" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
              <PhoneOutlinedIcon fontSize="inherit" aria-hidden />
              {t("salud.llamar", { telefono: link.phone.replace(/(\d{3})(\d{2})(\d{2})(\d{2})/, "$1 $2 $3 $4") })}
            </Link>
          )}
        </Box>
      ))}
    </Box>
  );
}

/** Los hábitos de un tipo, como botones que se marcan y desmarcan. */
function HabitChips({ kind, selected, label, onToggle }: { kind: HabitKind; selected: readonly string[]; label: string; onToggle: (key: string) => void }) {
  const { t } = useTranslation();
  return (
    <Box component="ul" aria-label={label} sx={{ listStyle: "none", p: 0, m: 0, display: "flex", flexWrap: "wrap", gap: 1 }}>
      {HEALTH_HABITS.filter((habit) => habit.kind === kind).map(({ key }) => {
        const on = selected.includes(key);
        return (
          <li key={key}>
            <Chip component="button" aria-pressed={on} label={t(`salud.habitos.lista.${key}`)} icon={on ? <CheckOutlinedIcon /> : undefined} color={on ? "secondary" : "default"} variant={on ? "filled" : "outlined"} onClick={() => onToggle(key)} />
          </li>
        );
      })}
    </Box>
  );
}

/**
 * RF-49 (Salud): "Tus hábitos". Lo que ya hace bien y lo que quiere cambiar,
 * de una lista: sin texto libre ni puntuación. Para cada cosa que quiere
 * cambiar, cómo empezar y quién ayuda; la app no deduce nada (RES-09). Solo se
 * guarda con Salud activa.
 */
export function HabitsSection({ habits, canSave, onChoose }: { habits: HealthHabitsChoice; canSave: boolean; onChoose: (next: HealthHabitsChoice) => Promise<ChoiceOutcome> }) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);
  const [effect, setEffect] = useState<ChoiceEffect | null>(null);

  async function toggle(list: "doing" | "changing", key: string) {
    const current = habits[list];
    const adding = !current.includes(key);
    const next = { ...habits, [list]: adding ? [...current, key] : current.filter((item) => item !== key) };
    setFailed(false);
    const outcome = await onChoose(next);
    setFailed(outcome === "failed");
    // Sin activar no se guarda nada: en vez de "Guardado", el aviso de activar (debajo). Lo dice el
    // resultado, no `canSave` al pulsar: antes de llegar las categorías aún no se sabía.
    if (outcome !== "saved") return setEffect(null);
    if (list === "changing" && adding) return setEffect({ message: t("salud.habitos.efectoCambiar", { habito: t(`salud.habitos.lista.${key}`) }), target: START_ANCHOR, linkLabel: t("salud.habitos.verComoEmpezar") });
    setEffect({ message: "" });
  }

  const changing = HEALTH_HABITS.filter((habit) => habits.changing.includes(habit.key));

  return (
    <LandingSection icon={ChecklistIcon} title={t("salud.habitos.titulo")} intro={t("salud.habitos.intro")}>
      <Typography variant="subtitle2" component="h3" sx={{ mb: 1 }}>
        {t("salud.habitos.yaHaces")}
      </Typography>
      <HabitChips kind="good" selected={habits.doing} label={t("salud.habitos.yaHaces")} onToggle={(key) => void toggle("doing", key)} />
      {habits.doing.length > 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {t("salud.habitos.animo", { count: habits.doing.length })}
        </Typography>
      )}
      <Typography variant="subtitle2" component="h3" sx={{ mt: 3, mb: 1 }}>
        {t("salud.habitos.quieresCambiar")}
      </Typography>
      <HabitChips kind="change" selected={habits.changing} label={t("salud.habitos.quieresCambiar")} onToggle={(key) => void toggle("changing", key)} />
      <ChoiceFeedback failed={failed} errorText={t("salud.habitos.error")} effect={effect} />
      {!canSave && <ActivateFirst />}

      {changing.length > 0 && (
        <Box id={START_ANCHOR} component="section" aria-label={t("salud.habitos.comoEmpezar")} sx={{ mt: 3, scrollMarginTop: 80 }}>
          <Typography variant="h3" sx={{ mb: 1.5 }}>
            {t("salud.habitos.comoEmpezar")}
          </Typography>
          <InfoCardList>
            {changing.map(({ key, helpers = [], links = [] }) => (
              <InfoCard
                key={key}
                title={t(`salud.habitos.lista.${key}`)}
                footer={
                  <>
                    <Typography variant="body2">
                      <strong>{t("salud.habitos.teAyuda")}</strong> {helpers.map((helper) => t(`salud.quien.lista.${helper}.nombre`)).join(", ")}
                    </Typography>
                    {links.length > 0 && <HealthLinks keys={links} />}
                  </>
                }
              >
                {t(`salud.habitos.empezar.${key}`)}
              </InfoCard>
            ))}
          </InfoCardList>
        </Box>
      )}
      <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 2 }}>
        {t("salud.habitos.privacidad")}
      </Typography>
    </LandingSection>
  );
}

/** RF-49 (Salud): "Quién te puede ayudar". Siempre a la vista, igual para todo el mundo: no aparece por lo que marque nadie (RES-09). */
export function WhoCanHelpSection() {
  const { t } = useTranslation();
  return (
    <LandingSection icon={LocalHospitalOutlinedIcon} title={t("salud.quien.titulo")} intro={t("salud.quien.intro")}>
      <InfoCardList>
        {HEALTH_CONTENT.professionals.map((key) => (
          <InfoCard key={key} title={t(`salud.quien.lista.${key}.nombre`)} footer={<MapsLink query={t(`salud.quien.lista.${key}.buscar`)} label={t("salud.quien.buscarCerca")} />}>
            {t(`salud.quien.lista.${key}.texto`)}
          </InfoCard>
        ))}
      </InfoCardList>
      <Box sx={{ mt: 2, p: 2, borderLeft: 4, borderColor: "secondary.main", bgcolor: "background.paper" }}>
        <Typography variant="body2" sx={{ mb: 0.5 }}>
          {t("salud.quien.urgente")}
        </Typography>
        <HelpLink />
      </Box>
    </LandingSection>
  );
}

/** RF-49 (Salud): "Lo básico". Comer, moverse, descansar y sin tabaco ni alcohol, con sus fuentes. Sin dietas. */
export function BasicsSection() {
  const { t } = useTranslation();
  return (
    <LandingSection icon={FavoriteBorderOutlinedIcon} title={t("salud.basico.titulo")} intro={t("salud.basico.intro")}>
      <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
        {HEALTH_CONTENT.basics.map(({ key, links = [] }) => (
          <Box component="li" key={key} sx={{ display: "flex", flexDirection: "column", gap: 1, p: 2, border: 1, borderColor: "divider", borderTop: 3, borderTopColor: "secondary.main", bgcolor: "background.paper" }}>
            <Typography variant="subtitle2" component="h3">
              {t(`salud.basico.lista.${key}.titulo`)}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
              {t(`salud.basico.lista.${key}.texto`)}
            </Typography>
            {links.length > 0 && <HealthLinks keys={links} />}
          </Box>
        ))}
      </Box>
      <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 2 }}>
        {t("salud.basico.aviso")}
      </Typography>
    </LandingSection>
  );
}
