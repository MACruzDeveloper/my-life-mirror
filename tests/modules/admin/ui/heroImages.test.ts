import { describe, expect, it } from "vitest";
import { coverCrop } from "@modules/admin/ui/heroImages";

describe("coverCrop (ADM-06): la parte de la imagen que se queda, centrada y con la proporción pedida", () => {
  it("recorta arriba y abajo una imagen demasiado alta, y los lados de una demasiado ancha", () => {
    expect(coverCrop({ width: 1600, height: 1200 }, { width: 1600, height: 900 })).toEqual({ x: 0, y: 150, width: 1600, height: 900 });
    expect(coverCrop({ width: 2000, height: 900 }, { width: 800, height: 450 })).toEqual({ x: 200, y: 0, width: 1600, height: 900 });
  });
});
