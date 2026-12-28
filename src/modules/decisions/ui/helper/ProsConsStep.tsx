import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import CloseIcon from "@mui/icons-material/Close";
import { useTranslation } from "react-i18next";
import { balanceOf, PRO_CON_WEIGHTS, type ProConWeight } from "@modules/decisions/domain/DecisionHelp";
import { ChoiceChips } from "../ChoiceChips";
import { ScaleBalance } from "./ScaleBalance";

export interface WeighedItem {
  readonly text: string;
  readonly weight: ProConWeight;
}
export interface ProsCons {
  readonly pros: readonly WeighedItem[];
  readonly cons: readonly WeighedItem[];
}
const NO_PROS_CONS: ProsCons = { pros: [], cons: [] };
type Side = keyof ProsCons;

/** Hasta cuántos pros o contras por opción, y su largo. */
const MAX_ITEMS = 8;
const MAX_ITEM_LENGTH = 80;
const DEFAULT_WEIGHT: ProConWeight = 1;

/** Un lado (pros o contras): lo apuntado, con su peso, y una fila para añadir. Intro también añade. */
function SideList({ side, items, onChange }: { side: Side; items: readonly WeighedItem[]; onChange: (items: WeighedItem[]) => void }) {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const [weight, setWeight] = useState<ProConWeight>(DEFAULT_WEIGHT);
  const key = side === "pros" ? { title: "pros", field: "pro", weight: "pesoPro", add: "anadirPro" } : { title: "contras", field: "contra", weight: "pesoContra", add: "anadirContra" };

  function add(submitEvent: React.FormEvent) {
    submitEvent.preventDefault();
    if (!text.trim() || items.length >= MAX_ITEMS) return;
    onChange([...items, { text: text.trim(), weight }]);
    setText("");
    setWeight(DEFAULT_WEIGHT);
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1, minWidth: 0 }}>
      <Typography variant="subtitle2" component="h4">
        {t(`decisiones.ayuda.prosContras.${key.title}`)}
      </Typography>
      {items.length > 0 && (
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 0.5 }}>
          {items.map((item, index) => (
            <Box component="li" key={`${item.text}-${index}`} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography variant="body2" sx={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>
                {item.text}{" "}
                <Typography component="span" variant="caption" color="text.secondary">
                  · {t(`decisiones.ayuda.prosContras.pesos.${item.weight}`)}
                </Typography>
              </Typography>
              <IconButton size="small" aria-label={t("decisiones.ayuda.prosContras.quitar", { texto: item.text })} onClick={() => onChange(items.filter((_, position) => position !== index))}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          ))}
        </Box>
      )}
      <Box component="form" onSubmit={add} sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <TextField label={t(`decisiones.ayuda.prosContras.${key.field}`)} value={text} onChange={(changeEvent) => setText(changeEvent.target.value)} size="small" slotProps={{ htmlInput: { maxLength: MAX_ITEM_LENGTH } }} />
        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <TextField
            select
            label={t(`decisiones.ayuda.prosContras.${key.weight}`)}
            value={weight}
            onChange={(changeEvent) => setWeight(Number(changeEvent.target.value) as ProConWeight)}
            size="small"
            sx={{ flex: 1 }}
            slotProps={{ select: { native: true } }}
          >
            {PRO_CON_WEIGHTS.map((option) => (
              <option key={option} value={option}>
                {t(`decisiones.ayuda.prosContras.pesos.${option}`)}
              </option>
            ))}
          </TextField>
          <Button type="submit" variant="outlined" size="small" disabled={!text.trim() || items.length >= MAX_ITEMS}>
            {t(`decisiones.ayuda.prosContras.${key.add}`)}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

/**
 * Pros y contras de cada opción, con su peso, y una balanza que se inclina hacia
 * lo que pesa más. Con varias opciones, se trabaja una a una y debajo se ve cómo
 * queda cada una.
 */
export function ProsConsStep({ options, prosCons, onChange }: { options: readonly string[]; prosCons: Readonly<Record<string, ProsCons>>; onChange: (option: string, value: ProsCons) => void }) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState(options[0]);
  const current = selected && options.includes(selected) ? selected : options[0];
  if (!current) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t("decisiones.ayuda.prosContras.sinOpciones")}
      </Typography>
    );
  }
  const reading = (option: string) => {
    const value = prosCons[option] ?? NO_PROS_CONS;
    const balance = balanceOf(value.pros, value.cons);
    return { ...balance, text: t(`decisiones.ayuda.prosContras.inclina.${balance.leaning}`) };
  };
  const value = prosCons[current] ?? NO_PROS_CONS;
  const currentReading = reading(current);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {options.length > 1 && <ChoiceChips label={t("decisiones.ayuda.prosContras.deQueOpcion")} options={options} optionLabel={(option) => option} selected={[current]} onToggle={setSelected} />}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
        <SideList key={`pros-${current}`} side="pros" items={value.pros} onChange={(pros) => onChange(current, { ...value, pros })} />
        <SideList key={`cons-${current}`} side="cons" items={value.cons} onChange={(cons) => onChange(current, { ...value, cons })} />
      </Box>
      <ScaleBalance
        pros={currentReading.pros}
        cons={currentReading.cons}
        prosLabel={t("decisiones.ayuda.prosContras.pros")}
        consLabel={t("decisiones.ayuda.prosContras.contras")}
        ariaLabel={t("decisiones.ayuda.prosContras.balanza", { opcion: current, pros: currentReading.pros, contras: currentReading.cons, lectura: currentReading.text })}
      />
      <Typography variant="body2" aria-live="polite" sx={{ textAlign: "center" }}>
        {currentReading.text}
      </Typography>
      {options.length > 1 && (
        <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
          {options.map((option) => (
            <Typography key={option} component="li" variant="body2" color="text.secondary">
              {t("decisiones.ayuda.prosContras.resumen", { opcion: option, lectura: reading(option).text })}
            </Typography>
          ))}
        </Box>
      )}
    </Box>
  );
}
