import Link from "@mui/material/Link";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { isPendingReview } from "@modules/decisions/domain/Decision";
import { useDecisions } from "@modules/decisions/ui/queries";
import { dayFromToday } from "@shared/domain/localDays";

/**
 * RF-51, en Inicio: una línea hacia el diario de decisiones. Con revisiones
 * pendientes, cuántas; si no, una invitación. Va al final de la página: no
 * empuja nada al llegar (la campana ya avisa de las pendientes).
 */
export function DecisionsLine() {
  const { t } = useTranslation();
  const decisions = useDecisions();
  if (decisions.isPending || decisions.isError) return null;
  const today = dayFromToday(0);
  const pending = decisions.data.filter((decision) => isPendingReview(decision, today)).length;
  return (
    <Link component={RouterLink} to="/perfil/resultados#decisiones">
      {pending > 0 ? t("decisiones.inicioPendientes", { count: pending }) : t("decisiones.inicioInvitar")}
    </Link>
  );
}
