interface Size {
  width: number;
  height: number;
}

/** Los dos tamaños de las cabeceras de categoría, los mismos que las que trae la app (`categoryHeroes.ts`). */
const HERO_SIZES = { desktop: { width: 1672, height: 941 }, mobile: { width: 828, height: 466 } } as const satisfies Record<string, Size>;
/** Más pequeña se vería borrosa en escritorio. ChatGPT las da de 1536 o más. */
export const MIN_HERO_WIDTH = 1200;
const QUALITY = 0.82;

export interface HeroImages {
  desktop: Blob;
  mobile: Blob;
}

/** La parte de la imagen que se queda: la mayor posible con la proporción pedida, centrada. */
export function coverCrop(source: Size, target: Size): { x: number; y: number } & Size {
  const scale = Math.min(source.width / target.width, source.height / target.height);
  const width = Math.round(target.width * scale);
  const height = Math.round(target.height * scale);
  return { x: Math.round((source.width - width) / 2), y: Math.round((source.height - height) / 2), width, height };
}

/** ADM-06: recorta la imagen elegida a los dos tamaños, en el navegador. Falla si no es una imagen o si es demasiado pequeña. */
export async function cropHeroImages(file: File): Promise<HeroImages> {
  const image = await createImageBitmap(file);
  try {
    if (coverCrop(image, HERO_SIZES.desktop).width < MIN_HERO_WIDTH) throw new Error("too small");
    return { desktop: await crop(image, HERO_SIZES.desktop), mobile: await crop(image, HERO_SIZES.mobile) };
  } finally {
    image.close();
  }
}

async function crop(image: ImageBitmap, target: Size): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = target.width;
  canvas.height = target.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("no canvas");
  context.imageSmoothingQuality = "high";
  const { x, y, width, height } = coverCrop(image, target);
  context.drawImage(image, x, y, width, height, 0, 0, target.width, target.height);
  // Safari no sabe escribir WebP y devuelve un PNG, que pesa mucho más: entonces, JPEG.
  const webp = await toBlob(canvas, "image/webp");
  return webp.type === "image/webp" ? webp : toBlob(canvas, "image/jpeg");
}

function toBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("no blob"))), type, QUALITY));
}
