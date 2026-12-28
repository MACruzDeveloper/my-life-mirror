import { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Link from "@mui/material/Link";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import CloseIcon from "@mui/icons-material/Close";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { MAX_DECISION_TITLE_LENGTH } from "@modules/decisions/domain/Decision";
import { whatWorkedBefore } from "@modules/decisions/domain/DecisionHelp";
import { ChoiceChips } from "../ChoiceChips";
import type { DecisionDto } from "../queries";
import { type ProsCons, ProsConsStep } from "./ProsConsStep";

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 4;
const MAX_OPTION_LENGTH = 80;
const MAX_ANSWER_LENGTH = 300;
const NOT_YET = "__notYet";
/** «Esperar» y «no hacer nada»: también son opciones, y a menudo se olvidan. */
const EASY_OPTIONS = ["esperar", "nada"] as const;

type StepKey = "question" | "options" | "prosCons" | "tenTenTen" | "premortem" | "before" | "close";

/** Un campo de texto de varias líneas para las preguntas abiertas. */
function Answer({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <TextField label={label} value={value} onChange={(changeEvent) => onChange(changeEvent.target.value)} size="small" multiline minRows={2} slotProps={{ htmlInput: { maxLength: MAX_ANSWER_LENGTH } }} />;
}

/**
 * RF-51, parte C: «Ayúdame a decidir». Un recorrido corto, paso a paso: qué hay
 * que decidir, las opciones, pros y contras con su peso, 10/10/10, imaginar que
 * salió mal, lo que funcionó antes (desde el diario) y con qué se queda. Nada se
 * guarda ni se envía: vive en esta pantalla. Si elige una opción, el formulario
 * del diario se abre con el título ya escrito. Plantillas fijas, sin IA.
 */
export function DecisionHelper({ decisions, onClose, onNote }: { decisions: readonly DecisionDto[]; onClose: () => void; onNote: (title: string) => void }) {
  const { t } = useTranslation();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<string[]>(["", ""]);
  const [prosCons, setProsCons] = useState<Record<string, ProsCons>>({});
  const [leaning, setLeaning] = useState<string>();
  const [tenTenTen, setTenTenTen] = useState({ minutos: "", meses: "", anos: "" });
  const [premortem, setPremortem] = useState({ que: "", evitar: "" });
  const [choice, setChoice] = useState<string>();

  const filledOptions = [...new Set(options.map((option) => option.trim()).filter(Boolean))];
  const worked = whatWorkedBefore(decisions);
  const steps: StepKey[] = ["question", "options", "prosCons", "tenTenTen", "premortem", ...(worked ? (["before"] as const) : []), "close"];
  const step = steps[stepIndex];
  const isLast = stepIndex === steps.length - 1;

  // Al cambiar de paso, el foco va a su título: quien usa lector de pantalla sabe dónde está.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [stepIndex]);

  function note(option?: string) {
    const title = option ? t("decisiones.ayuda.cierre.tituloPropuesto", { pregunta: question.trim(), opcion: option }) : question.trim();
    onNote(title.slice(0, MAX_DECISION_TITLE_LENGTH));
  }

  const titles: Record<StepKey, string> = {
    question: t("decisiones.ayuda.pregunta.titulo"),
    options: t("decisiones.ayuda.opciones.titulo"),
    prosCons: t("decisiones.ayuda.prosContras.titulo"),
    tenTenTen: t("decisiones.ayuda.diez.titulo"),
    premortem: t("decisiones.ayuda.premortem.titulo"),
    before: t("decisiones.ayuda.antes.titulo"),
    close: t("decisiones.ayuda.cierre.titulo"),
  };

  return (
    <Box component="section" aria-labelledby="ayuda-decidir-titulo" sx={{ position: "relative", display: "flex", flexDirection: "column", gap: 2, p: 2.5, pr: { xs: 2.5, sm: 6 }, border: 1, borderColor: "divider", bgcolor: "background.paper" }}>
      <IconButton size="small" aria-label={t("comun.cerrar")} onClick={onClose} sx={{ position: "absolute", top: 8, right: 8 }}>
        <CloseIcon fontSize="small" />
      </IconButton>
      <Box sx={{ pr: { xs: 4, sm: 0 } }}>
        <Typography id="ayuda-decidir-titulo" variant="overline" component="p" color="text.secondary">
          {t("decisiones.ayuda.titulo")} · {t("decisiones.ayuda.paso", { actual: stepIndex + 1, total: steps.length })}
        </Typography>
        <Typography ref={headingRef} tabIndex={-1} variant="h3" component="h3" sx={{ outline: "none" }}>
          {titles[step]}
        </Typography>
      </Box>

      {step === "question" && (
        <>
          <Typography variant="body2" color="text.secondary">
            {t("decisiones.ayuda.intro")}
          </Typography>
          <TextField
            label={t("decisiones.ayuda.pregunta.titulo")}
            helperText={t("decisiones.ayuda.pregunta.ejemplo")}
            value={question}
            onChange={(changeEvent) => setQuestion(changeEvent.target.value)}
            size="small"
            required
            slotProps={{ htmlInput: { maxLength: MAX_DECISION_TITLE_LENGTH } }}
          />
        </>
      )}

      {step === "options" && (
        <>
          <Typography variant="body2" color="text.secondary">
            {t("decisiones.ayuda.opciones.descripcion")}
          </Typography>
          {options.map((option, index) => (
            <TextField
              key={index}
              label={t("decisiones.ayuda.opciones.opcion", { numero: index + 1 })}
              value={option}
              onChange={(changeEvent) => setOptions((current) => current.map((value, position) => (position === index ? changeEvent.target.value : value)))}
              size="small"
              slotProps={{ htmlInput: { maxLength: MAX_OPTION_LENGTH } }}
            />
          ))}
          {options.length < MAX_OPTIONS && (
            <Button startIcon={<AddOutlinedIcon />} onClick={() => setOptions((current) => [...current, ""])} sx={{ alignSelf: "flex-start" }}>
              {t("decisiones.ayuda.opciones.anadir")}
            </Button>
          )}
          {filledOptions.length < MIN_OPTIONS + 1 && (
            <ChoiceChips
              label={t("decisiones.ayuda.opciones.sugerencia")}
              options={EASY_OPTIONS.map((key) => t(`decisiones.ayuda.opciones.${key}`)).filter((text) => !filledOptions.includes(text))}
              optionLabel={(option) => option}
              selected={[]}
              onToggle={(option) =>
                setOptions((current) => {
                  const empty = current.findIndex((value) => !value.trim());
                  if (empty >= 0) return current.map((value, position) => (position === empty ? option : value));
                  return current.length < MAX_OPTIONS ? [...current, option] : current;
                })
              }
            />
          )}
        </>
      )}

      {step === "prosCons" && (
        <>
          <Typography variant="body2" color="text.secondary">
            {t("decisiones.ayuda.prosContras.descripcion")}
          </Typography>
          <ProsConsStep options={filledOptions} prosCons={prosCons} onChange={(option, value) => setProsCons((current) => ({ ...current, [option]: value }))} />
        </>
      )}

      {step === "tenTenTen" && (
        <>
          {filledOptions.length > 1 && <ChoiceChips label={t("decisiones.ayuda.diez.inclinacion")} options={filledOptions} optionLabel={(option) => option} selected={leaning ? [leaning] : []} onToggle={(option) => setLeaning((current) => (current === option ? undefined : option))} />}
          <Typography variant="body2" color="text.secondary">
            {t("decisiones.ayuda.diez.descripcion")}
          </Typography>
          {(["minutos", "meses", "anos"] as const).map((key) => (
            <Answer key={key} label={t(`decisiones.ayuda.diez.${key}`)} value={tenTenTen[key]} onChange={(value) => setTenTenTen((current) => ({ ...current, [key]: value }))} />
          ))}
        </>
      )}

      {step === "premortem" &&
        (["que", "evitar"] as const).map((key) => <Answer key={key} label={t(`decisiones.ayuda.premortem.${key}`)} value={premortem[key]} onChange={(value) => setPremortem((current) => ({ ...current, [key]: value }))} />)}

      {step === "before" && worked && (
        <>
          <Typography variant="body2">{t("decisiones.ayuda.antes.descripcion", { count: worked.total })}</Typography>
          {[
            { title: t("decisiones.ayuda.antes.tuvisteEnCuenta"), items: worked.influences, prefix: "influenciasOpciones" },
            { title: t("decisiones.ayuda.antes.comoDecidiste"), items: worked.feelings, prefix: "sentimientos" },
          ]
            .filter((group) => group.items.length > 0)
            .map((group) => (
              <Box key={group.prefix}>
                <Typography variant="subtitle2" component="h4">
                  {group.title}
                </Typography>
                <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                  {group.items.map((item) => (
                    <Typography key={item.key} component="li" variant="body2">
                      {t("decisiones.ayuda.antes.item", { nombre: t(`decisiones.${group.prefix}.${item.key}`), count: item.count, total: worked.total })}
                    </Typography>
                  ))}
                </Box>
              </Box>
            ))}
          <Typography variant="caption" color="text.secondary">
            {t("decisiones.ayuda.antes.nota")}
          </Typography>
        </>
      )}

      {step === "close" && (
        <>
          <ChoiceChips
            label={t("decisiones.ayuda.cierre.elige")}
            options={[...filledOptions, NOT_YET]}
            optionLabel={(option) => (option === NOT_YET ? t("decisiones.ayuda.cierre.noSe") : option)}
            selected={choice ? [choice] : []}
            onToggle={(option) => setChoice((current) => (current === option ? undefined : option))}
          />
          {choice === NOT_YET ? (
            <Typography variant="body2" color="text.secondary">
              {t("decisiones.ayuda.cierre.noSeTexto")}
            </Typography>
          ) : (
            (choice || filledOptions.length === 0) && (
              <Button variant="contained" color="secondary" onClick={() => note(choice)} sx={{ alignSelf: "flex-start" }}>
                {t("decisiones.ayuda.cierre.apuntar")}
              </Button>
            )
          )}
        </>
      )}

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
        {stepIndex > 0 && <Button onClick={() => setStepIndex((index) => index - 1)}>{t("decisiones.ayuda.atras")}</Button>}
        {!isLast && (
          <Button variant="outlined" disabled={step === "question" && !question.trim()} onClick={() => setStepIndex((index) => index + 1)}>
            {t("decisiones.ayuda.siguiente")}
          </Button>
        )}
        {isLast && <Button onClick={onClose}>{t("comun.cerrar")}</Button>}
      </Box>

      <Box sx={{ borderTop: 1, borderColor: "divider", pt: 1.5, display: "flex", flexDirection: "column", gap: 0.5 }}>
        <Typography variant="caption" color="text.secondary">
          {t("decisiones.ayuda.privado")}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {t("decisiones.ayuda.cuidado")}{" "}
          <Link component={RouterLink} to="/ayuda" color="inherit" underline="always">
            {t("decisiones.ayuda.lineas")}
          </Link>
        </Typography>
      </Box>
    </Box>
  );
}
