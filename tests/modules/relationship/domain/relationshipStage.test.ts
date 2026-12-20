import { describe, expect, it } from "vitest";
import { relationshipStage } from "@modules/relationship/domain/RelationshipProfile";

describe("La etapa de la relación (RF-49, Pareja)", () => {
  it("va por los años juntos: menos de 2, de 2 a 6, de 7 a 19 y 20 o más", () => {
    expect([2026, 2025, 2024, 2020, 2019, 2007, 2006, 1980].map((sinceYear) => relationshipStage(sinceYear, 2026))).toEqual([
      "beginning",
      "beginning",
      "building",
      "building",
      "renewing",
      "renewing",
      "rediscovering",
      "rediscovering",
    ]);
  });
});
