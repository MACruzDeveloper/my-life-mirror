import Box from "@mui/material/Box";
import Button from "@mui/material/Button";

/** Un botón que abre el selector de archivos. El campo sigue ahí, invisible: se llega con el teclado y lo lee un lector de pantalla. */
export function FileButton({ label, accept, disabled, onFile }: { label: string; accept: string; disabled: boolean; onFile: (file: File) => void }) {
  return (
    <Button component="label" variant="contained" color="secondary" size="small" disabled={disabled}>
      {label}
      <Box
        component="input"
        type="file"
        accept={accept}
        aria-label={label}
        disabled={disabled}
        onChange={(changeEvent: React.ChangeEvent<HTMLInputElement>) => {
          const file = changeEvent.target.files?.[0];
          changeEvent.target.value = "";
          if (file) onFile(file);
        }}
        sx={{ position: "absolute", width: 1, height: 1, opacity: 0, overflow: "hidden" }}
      />
    </Button>
  );
}
