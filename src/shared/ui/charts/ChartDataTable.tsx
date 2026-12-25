import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TableChartOutlinedIcon from "@mui/icons-material/TableChartOutlined";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";

export interface ChartDataTableProps {
  caption: string;
  /** La primera columna nombra la fila; las demás son datos (alineados a la derecha). */
  headers: string[];
  rows: { key: string; cells: (string | number)[] }[];
  showLabel: string;
  hideLabel: string;
}

/**
 * Alternativa accesible a cualquier gráfico: una tabla plegable con sus datos.
 * El tooltip de ECharts solo funciona con ratón o tacto; esta tabla también
 * con teclado y lector de pantalla.
 */
export function ChartDataTable({ caption, headers, rows, showLabel, hideLabel }: ChartDataTableProps) {
  const [open, setOpen] = useState(false);

  return (
    <Box>
      {/* Con aspecto de botón (no un enlace suelto): se ve que se puede pulsar, igual en todos los gráficos. */}
      <Button size="small" variant="outlined" color="secondary" startIcon={<TableChartOutlinedIcon />} aria-expanded={open} onClick={() => setOpen((value) => !value)} sx={{ textTransform: "none" }}>
        {open ? hideLabel : showLabel}
      </Button>
      {open && (
        <Table size="small" aria-label={caption}>
          <TableHead>
            <TableRow>
              {headers.map((header, index) => (
                <TableCell key={header} align={index === 0 ? "left" : "right"}>
                  {header}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.key}>
                {row.cells.map((cell, index) => (
                  <TableCell key={index} align={index === 0 ? "left" : "right"}>
                    {cell}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Box>
  );
}
