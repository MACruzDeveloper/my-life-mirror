import { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogTitle from "@mui/material/DialogTitle";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import BalanceOutlinedIcon from "@mui/icons-material/BalanceOutlined";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { isPendingReview } from "@modules/decisions/domain/Decision";
import { useCategories } from "@modules/categories/ui/queries";
import { useCategoryLabel } from "@modules/categories/ui/categoryLabels";
import { dayFromToday } from "@shared/domain/localDays";
import { DecisionForm } from "./DecisionForm";
import { DecisionItem } from "./DecisionItem";
import { DecisionPatterns } from "./DecisionPatterns";
import { DecisionHelper } from "./helper/DecisionHelper";
import { type DecisionDto, useDecisionActions, useDecisions } from "./queries";

/** El ancla de la sección: la usan la campana, el calendario, Inicio y las páginas de categoría. */
export const DECISIONS_ANCHOR = "decisiones";
/** Con este ancla (desde Inicio), la sección se abre con «Ayúdame a decidir». */
export const DECIDE_ANCHOR = "decidir";

type Mode = { kind: "idle" } | { kind: "adding"; title?: string } | { kind: "helping" };

/**
 * RF-51: el diario de decisiones, en Resultados. Tres grupos: las que toca
 * revisar (con el formulario a la vista), las que se revisan más adelante y las
 * revisadas. Arriba, apuntar una decisión o «Ayúdame a decidir» (parte C). El título es privado: no se envía a la IA ni se comparte.
 */
export function DecisionsSection() {
  const { t } = useTranslation();
  const { hash } = useLocation();
  const rootRef = useRef<HTMLElement>(null);
  const decisions = useDecisions();
  const { deleteDecision } = useDecisionActions();
  const categories = useCategories().data ?? [];
  const { categoryLabel } = useCategoryLabel();
  const [mode, setMode] = useState<Mode>(() => (hash === `#${DECIDE_ANCHOR}` ? { kind: "helping" } : { kind: "idle" }));
  const [toDelete, setToDelete] = useState<DecisionDto | null>(null);
  const [saved, setSaved] = useState(false);
  const list = decisions.data ?? [];

  // Desde la campana, el calendario, Inicio o una categoría: cuando ya hay lista, se baja hasta aquí.
  useEffect(() => {
    if ((hash === `#${DECISIONS_ANCHOR}` || hash === `#${DECIDE_ANCHOR}`) && !decisions.isPending) rootRef.current?.scrollIntoView?.({ block: "start" });
  }, [hash, decisions.isPending]);
  const today = dayFromToday(0);
  const due = list.filter((decision) => isPendingReview(decision, today)).sort((a, b) => a.reviewOn.localeCompare(b.reviewOn));
  const upcoming = list.filter((decision) => decision.outcome === undefined && !isPendingReview(decision, today)).sort((a, b) => a.reviewOn.localeCompare(b.reviewOn));
  const reviewed = list.filter((decision) => decision.outcome !== undefined);

  function categoryOf(decision: DecisionDto) {
    const category = categories.find((candidate) => candidate.id === decision.categoryId);
    if (!category) return undefined;
    const label = categoryLabel(category.catalogId);
    return { name: label.name || category.name, ...(label.pageKey ? { pageKey: label.pageKey } : {}) };
  }

  const groups = [
    { key: "due", title: t("decisiones.tocaRevisar"), items: due },
    { key: "upcoming", title: t("decisiones.masAdelante"), items: upcoming },
    { key: "reviewed", title: t("decisiones.revisadas"), items: reviewed },
  ].filter((group) => group.items.length > 0);

  return (
    <Box component="section" ref={rootRef} id={DECISIONS_ANCHOR} aria-labelledby="decisiones-titulo" sx={{ display: "flex", flexDirection: "column", gap: 2, scrollMarginTop: 80 }}>
      <Box>
        <Typography id="decisiones-titulo" variant="h3" component="h2" sx={{ mb: 1 }}>
          {t("decisiones.titulo")}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t("decisiones.descripcion")}
        </Typography>
        <Typography variant="caption" color="text.secondary" component="p">
          {t("decisiones.privado")}
        </Typography>
      </Box>
      {mode.kind === "adding" ? (
        <DecisionForm
          initialTitle={mode.title}
          onSaved={() => {
            setMode({ kind: "idle" });
            setSaved(true);
          }}
          onCancel={() => setMode({ kind: "idle" })}
        />
      ) : mode.kind === "helping" ? (
        <DecisionHelper decisions={list} onClose={() => setMode({ kind: "idle" })} onNote={(title) => setMode({ kind: "adding", title })} />
      ) : (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={<AddOutlinedIcon />}
            onClick={() => {
              setSaved(false);
              setMode({ kind: "adding" });
            }}
          >
            {t("decisiones.nueva")}
          </Button>
          <Button
            variant="outlined"
            startIcon={<BalanceOutlinedIcon />}
            onClick={() => {
              setSaved(false);
              setMode({ kind: "helping" });
            }}
          >
            {t("decisiones.ayuda.abrir")}
          </Button>
        </Box>
      )}
      <Box role="status">
        {saved && mode.kind === "idle" && (
          <Typography variant="body2" sx={{ color: "success.dark" }}>
            {t("decisiones.apuntada")}
          </Typography>
        )}
      </Box>
      {decisions.isPending ? (
        <Box aria-hidden sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {[0, 1].map((row) => (
            <Skeleton key={row} variant="rectangular" height={48} />
          ))}
        </Box>
      ) : decisions.isError ? (
        <Typography variant="body2" color="error">
          {t("decisiones.errorCarga")}
        </Typography>
      ) : list.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t("decisiones.vacio")}
        </Typography>
      ) : (
        groups.map((group) => (
          <Box key={group.key}>
            <Typography variant="subtitle2" component="h3" sx={{ mb: 1 }}>
              {group.title}
            </Typography>
            <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 2 }}>
              {group.items.map((decision) => (
                <DecisionItem key={decision.id} decision={decision} due={group.key === "due"} category={categoryOf(decision)} onDelete={setToDelete} />
              ))}
            </Box>
          </Box>
        ))
      )}
      {!decisions.isPending && !decisions.isError && <DecisionPatterns decisions={list} />}
      <Dialog open={toDelete !== null} onClose={() => setToDelete(null)}>
        <DialogTitle>{t("decisiones.confirmarEliminar", { titulo: toDelete?.title ?? "" })}</DialogTitle>
        <DialogActions>
          <Button onClick={() => setToDelete(null)}>{t("decisiones.cancelar")}</Button>
          <Button
            color="error"
            onClick={() => {
              if (toDelete) void deleteDecision(toDelete.id);
              setToDelete(null);
            }}
          >
            {t("decisiones.eliminar")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
