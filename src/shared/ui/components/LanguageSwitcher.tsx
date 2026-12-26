import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { useTranslation } from "react-i18next";

/**
 * Selector de idioma ES | EN (RNF-10), en la cabecera de toda la app (también la
 * pública, UX-15). Cada botón se anuncia con lo que se ve y el nombre del idioma en ese
 * idioma («EN, English», con `lang="en"`), para que lo reconozca quien todavía no entiende
 * el actual y para que el control por voz lo encuentre por lo que ve (WCAG 2.5.3). La elección se recuerda en el dispositivo (ver `i18n/index.ts`).
 */
export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const isEnglish = i18n.language.startsWith("en");
  const choose = (code: "es" | "en") => void i18n.changeLanguage(code);

  const option = (code: "es" | "en", short: string, name: string, selected: boolean) => (
    <ButtonBase
      onClick={() => choose(code)}
      aria-pressed={selected}
      aria-label={`${short}, ${name}`}
      lang={code}
      sx={{ minWidth: 28, minHeight: 44, px: 0.5, typography: "body2", fontWeight: selected ? 700 : 400, opacity: selected ? 1 : 0.7, textDecoration: selected ? "underline" : "none", textUnderlineOffset: "4px" }}
    >
      {short}
    </ButtonBase>
  );
  return (
    <Box sx={{ display: "inline-flex", alignItems: "center" }}>
      {option("es", "ES", "Español", !isEnglish)}
      {/* Una barra inclinada pequeña: la vertical ya separa los grupos de la cabecera. */}
      <Box aria-hidden sx={{ typography: "caption", opacity: 0.5 }}>
        /
      </Box>
      {option("en", "EN", "English", isEnglish)}
    </Box>
  );
}
