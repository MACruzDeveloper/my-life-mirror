/** RF-49 (Trabajo): los bloques a los que lleva la respuesta a «Tu situación». */
export const WORK_ANCHORS = { search: "trabajo-buscar", balance: "trabajo-equilibrio", rights: "trabajo-derechos", future: "trabajo-futuro", dream: "trabajo-sueno" } as const;

export type WorkBlock = "search" | "balance" | "rights" | "future" | "dream";

/**
 * El orden de los bloques según la situación: buscando o estudiando, buscar
 * trabajo primero; con trabajo (o sin responder), lo del día a día y buscar al
 * final; cuidando, cuidarse primero; jubilado/a, sin buscar ni derechos.
 */
export function workBlockOrder(status: string | undefined): readonly WorkBlock[] {
  if (status === "jobSeeking" || status === "studying") return ["search", "balance", "rights", "future", "dream"];
  if (status === "caring") return ["balance", "future", "dream", "search", "rights"];
  if (status === "retired") return ["balance", "future", "dream"];
  return ["balance", "rights", "future", "dream", "search"];
}
