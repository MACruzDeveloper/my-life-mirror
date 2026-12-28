import { useId } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";
import CheckOutlinedIcon from "@mui/icons-material/CheckOutlined";

interface ChoiceChipsProps {
  label: string;
  options: readonly string[];
  /** Texto visible de cada opción. */
  optionLabel: (option: string) => string;
  selected: readonly string[];
  onToggle: (option: string) => void;
}

/**
 * RF-51: respuestas cerradas como botones que se marcan (`aria-pressed`), como
 * los hábitos de Salud. Sirve para una o varias: quien la usa decide qué pasa al pulsar.
 */
export function ChoiceChips({ label, options, optionLabel, selected, onToggle }: ChoiceChipsProps) {
  const labelId = useId();
  return (
    <Box>
      <Typography id={labelId} variant="body2" sx={{ mb: 0.75 }}>
        {label}
      </Typography>
      <Box component="ul" aria-labelledby={labelId} sx={{ listStyle: "none", p: 0, m: 0, display: "flex", flexWrap: "wrap", gap: 1 }}>
        {options.map((option) => {
          const on = selected.includes(option);
          return (
            <li key={option}>
              <Chip component="button" type="button" aria-pressed={on} label={optionLabel(option)} icon={on ? <CheckOutlinedIcon /> : undefined} color={on ? "secondary" : "default"} variant={on ? "filled" : "outlined"} onClick={() => onToggle(option)} />
            </li>
          );
        })}
      </Box>
    </Box>
  );
}
