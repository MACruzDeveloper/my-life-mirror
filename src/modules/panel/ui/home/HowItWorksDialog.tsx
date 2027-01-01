import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Zoom from "@mui/material/Zoom";
import CloseIcon from "@mui/icons-material/Close";
import { useTranslation } from "react-i18next";
import { HowItWorks } from "@shared/ui/components/HowItWorks";
import { prefersReducedMotion } from "@shared/ui/motion";

/**
 * UX-01: «Cómo funciona», en una ventana que crece desde el botón que la abre (`origin`, el centro del botón en la
 * pantalla). Con «reducir movimiento», aparece sin animación.
 */
export function HowItWorksDialog({ open, origin, onClose }: { open: boolean; origin?: string; onClose: () => void }) {
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="como-funciona-titulo"
      maxWidth="sm"
      fullWidth
      slots={{ transition: Zoom }}
      slotProps={{ transition: { style: { transformOrigin: origin } } }}
      transitionDuration={prefersReducedMotion() ? 0 : { enter: 350, exit: 200 }}
    >
      <DialogTitle id="como-funciona-titulo" sx={{ pr: 7 }}>
        {t("guia.comoFunciona")}
      </DialogTitle>
      <IconButton aria-label={t("comun.cerrar")} onClick={onClose} sx={{ position: "absolute", top: 8, right: 8 }}>
        <CloseIcon />
      </IconButton>
      <DialogContent sx={{ pb: 4 }}>
        <HowItWorks titled={false} />
      </DialogContent>
    </Dialog>
  );
}
