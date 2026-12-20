import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import { useTranslation } from "react-i18next";

/** Cuánto se ve el "Copiado" antes de volver a "Copiar". */
const COPIED_MS = 3000;

/**
 * RF-49 (Tecnología): un prompt de ejemplo, escrito por una persona, para
 * copiarlo y pegarlo en el asistente que use cada cual. La app no lo envía a
 * ninguna IA.
 */
export function PromptBox({ text }: { text: string }) {
  const { t } = useTranslation();
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state !== "copied") return;
    const timer = window.setTimeout(() => setState("idle"), COPIED_MS);
    return () => window.clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    <Box>
      <Typography variant="subtitle2" component="h4" sx={{ mb: 0.5 }}>
        {t("tecnologia.ia.prompt")}
      </Typography>
      <Typography variant="caption" color="text.secondary" component="p" sx={{ mb: 1 }}>
        {t("tecnologia.ia.promptAyuda")}
      </Typography>
      <Typography variant="body2" component="p" sx={{ p: 1.5, borderLeft: 4, borderColor: "secondary.main", bgcolor: (theme) => alpha(theme.palette.secondary.main, 0.08), fontStyle: "italic", whiteSpace: "pre-wrap" }}>
        {text}
      </Typography>
      <Box sx={{ mt: 1, display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
        <Button size="small" variant="outlined" color="secondary" startIcon={<ContentCopyOutlinedIcon />} onClick={() => void copy()}>
          {t("tecnologia.ia.copiar")}
        </Button>
        <Typography role="status" variant="body2" color={state === "failed" ? "error" : "text.secondary"}>
          {state === "copied" ? t("tecnologia.ia.copiado") : state === "failed" ? t("tecnologia.ia.errorCopiar") : ""}
        </Typography>
      </Box>
    </Box>
  );
}
