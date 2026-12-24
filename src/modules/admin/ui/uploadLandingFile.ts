/** ADM-05 y ADM-06: el archivo va del navegador al almacén, con la dirección de un solo uso que da el servidor. Devuelve la ruta con la que se guarda después. */
export async function uploadLandingFile(categoryKey: string, file: Blob, contentType: string): Promise<string> {
  const prepared = await fetch("/api/admin/landings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ categoryKey, contentType }) });
  if (!prepared.ok) throw new Error("rejected");
  const { path, uploadUrl } = (await prepared.json()) as { path: string; uploadUrl: string };
  // La ruta es única y el archivo no cambia nunca: se puede guardar en caché un año.
  const sent = await fetch(uploadUrl, { method: "PUT", headers: { "Content-Type": contentType, "Cache-Control": "max-age=31536000" }, body: file });
  if (!sent.ok) throw new Error("rejected");
  return path;
}
