import { useId } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";

/**
 * UX-01. "Cómo funciona" en pasos numerados. Lo usan su página pública (UX-15,
 * antes de tener cuenta; ahí el título es el de la página: `titled={false}`) y la
 * bienvenida de Inicio (justo después de registrarse): los dos momentos en los que
 * la validación mostró que hacía falta explicarlo. Los números, en el azul de acento.
 */
export function HowItWorks({ titled = true }: { titled?: boolean }) {
  const { t } = useTranslation();
  const headingId = useId();
  const steps = t("guia.pasos", { returnObjects: true }) as string[];

  return (
    <Box component="section" aria-labelledby={titled ? headingId : undefined} aria-label={titled ? undefined : t("guia.comoFunciona")} sx={{ textAlign: "left" }}>
      {titled && (
        <Typography id={headingId} variant="h2" sx={{ mb: 1.5, textAlign: "center" }}>
          {t("guia.comoFunciona")}
        </Typography>
      )}
      <Box component="ol" sx={{ listStyle: "none", p: 0, m: 0, display: "flex", flexDirection: "column", gap: 1.5 }}>
        {steps.map((step, index) => (
          <Box component="li" key={step} sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
            <Box
              aria-hidden
              sx={{
                flexShrink: 0,
                width: 28,
                height: 28,
                borderRadius: "50%",
                bgcolor: "secondary.main",
                color: "secondary.contrastText",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                typography: "subtitle2",
              }}
            >
              {index + 1}
            </Box>
            <Typography variant="body1" sx={{ pt: 0.25 }}>
              {step}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
