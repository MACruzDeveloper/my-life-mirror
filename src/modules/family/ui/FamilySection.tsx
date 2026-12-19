import { useState } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import FamilyRestroomOutlinedIcon from "@mui/icons-material/FamilyRestroomOutlined";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { type ChoiceEffect, ChoiceFeedback } from "@modules/categories/ui/landing/ChoiceFeedback";
import { CHILD_AGES, CHILDREN_ANSWERS, type ChildrenAnswer, FAMILY_PETS } from "@modules/family/domain/FamilyProfile";
import type { FamilyChoice } from "./familyQueries";
import { FAMILY_PETS_ANCHOR, FAMILY_PLANS_ANCHOR } from "./familyAnchors";

/** Marcar o desmarcar un valor de una lista, sin repetirlo. */
function toggled<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

/**
 * RF-49 (Familia): "Tu familia". Si hay hijos (y de qué edades, por tramos) y
 * si hay mascotas: solo ordena los planes y los bloques. Nada sobre cómo es la
 * familia: eso lo cubren las tarjetas de "Familias de muchas formas". Al
 * guardar, dice qué ha cambiado más abajo y lleva allí.
 */
export function FamilySection({ choice, onChoose }: { choice: FamilyChoice | null; onChoose: (next: FamilyChoice) => Promise<boolean> }) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);
  const [effect, setEffect] = useState<ChoiceEffect | null>(null);
  const current: FamilyChoice = choice ?? { childAges: [], pets: [] };

  /** Lo que cambia abajo: los hijos ordenan los planes y las ideas; con mascotas, su bloque sube. Las edades no cambian nada más. */
  function effectOf(next: FamilyChoice, changed: "children" | "ages" | "pets"): ChoiceEffect {
    const toPlans = { target: FAMILY_PLANS_ANCHOR, linkLabel: t("familia.situacion.respuesta.verPlanes") };
    if (changed === "pets") return { message: t(next.pets.length > 0 ? "familia.situacion.respuesta.mascotasSube" : "familia.situacion.respuesta.mascotasBaja"), target: FAMILY_PETS_ANCHOR, linkLabel: t("familia.situacion.respuesta.verMascotas") };
    if (changed === "children" && next.children) return { message: t(`familia.situacion.respuesta.${next.children}`), ...toPlans };
    return { message: "", ...toPlans };
  }

  async function save(next: FamilyChoice, changed: "children" | "ages" | "pets") {
    setFailed(false);
    const saved = await onChoose(next);
    setFailed(!saved);
    setEffect(saved ? effectOf(next, changed) : null);
  }

  return (
    <LandingSection icon={FamilyRestroomOutlinedIcon} title={t("familia.situacion.titulo")} intro={t("familia.situacion.intro")}>
      <Typography id="familia-hijos" variant="subtitle2" component="p" sx={{ mb: 1 }}>
        {t("familia.situacion.hijosPregunta")}
      </Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        color="secondary"
        value={current.children ?? null}
        aria-labelledby="familia-hijos"
        // Pulsar la que ya está elegida no la quita; las edades solo quedan con "Sí".
        onChange={(_, children: ChildrenAnswer | null) => children && void save({ ...current, children, childAges: children === "yes" ? current.childAges : [] }, "children")}
        sx={{ flexWrap: "wrap" }}
      >
        {CHILDREN_ANSWERS.map((answer) => (
          <ToggleButton key={answer} value={answer} sx={{ textTransform: "none", px: 2 }}>
            {t(`familia.situacion.hijos.${answer}`)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      {current.children === "yes" && (
        <Box sx={{ mt: 2 }}>
          <Typography id="familia-edades" variant="subtitle2" component="p" sx={{ mb: 1 }}>
            {t("familia.situacion.edadesPregunta")}
          </Typography>
          <Box role="group" aria-labelledby="familia-edades" sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            {CHILD_AGES.map((age) => {
              const selected = current.childAges.includes(age);
              return (
                <Chip
                  key={age}
                  label={t(`familia.situacion.edades.${age}`)}
                  color={selected ? "secondary" : "default"}
                  variant={selected ? "filled" : "outlined"}
                  aria-pressed={selected}
                  onClick={() => void save({ ...current, childAges: CHILD_AGES.filter((band) => toggled(current.childAges, age).includes(band)) }, "ages")}
                />
              );
            })}
          </Box>
        </Box>
      )}

      <Typography id="familia-mascotas" variant="subtitle2" component="p" sx={{ mt: 3, mb: 1 }}>
        {t("familia.situacion.mascotasPregunta")}
      </Typography>
      <Box role="group" aria-labelledby="familia-mascotas" sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        {FAMILY_PETS.map((pet) => {
          const selected = current.pets.includes(pet);
          return (
            <Chip
              key={pet}
              label={t(`familia.situacion.mascotas.${pet}`)}
              color={selected ? "secondary" : "default"}
              variant={selected ? "filled" : "outlined"}
              aria-pressed={selected}
              onClick={() => void save({ ...current, pets: FAMILY_PETS.filter((option) => toggled(current.pets, pet).includes(option)) }, "pets")}
            />
          );
        })}
      </Box>

      <ChoiceFeedback failed={failed} errorText={t("familia.situacion.error")} effect={effect} />
      <Typography variant="caption" color="text.secondary" component="p">
        {t("familia.situacion.privacidad")}
      </Typography>
    </LandingSection>
  );
}
