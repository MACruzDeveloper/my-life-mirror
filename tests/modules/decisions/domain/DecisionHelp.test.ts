import { describe, expect, it } from "vitest";
import { balanceOf, whatWorkedBefore } from "@modules/decisions/domain/DecisionHelp";

const reviewed = (wouldRepeat: string, influences: string[], feeling?: string) => ({ outcome: "good", wouldRepeat, influences, ...(feeling ? { feeling } : {}) });

describe("ayúdame a decidir (RF-51, parte C)", () => {
  it("la balanza suma el peso de cada pro y cada contra, no cuántos hay", () => {
    expect(balanceOf([{ weight: 1 }, { weight: 1 }], [{ weight: 3 }])).toEqual({ pros: 2, cons: 3, leaning: "cons" });
    expect(balanceOf([{ weight: 2 }], [{ weight: 2 }])).toEqual({ pros: 2, cons: 2, leaning: "even" });
    expect(balanceOf([{ weight: 3 }], []).leaning).toBe("pros");
  });

  it("«lo que te funcionó antes» cuenta solo en las decisiones que repetirías, y desde tres", () => {
    const two = [reviewed("yes", ["friends"]), reviewed("yes", ["friends"])];
    expect(whatWorkedBefore(two)).toBeUndefined();

    const decisions = [
      reviewed("yes", ["friends", "data"], "calm"),
      reviewed("yes", ["friends"], "calm"),
      reviewed("yes", ["coin"], "rushed"),
      reviewed("no", ["coin"], "rushed"),
      reviewed("no", ["coin"], "rushed"),
      // Sin revisar o «no lo sé»: no cuentan.
      { influences: ["coin"], wouldRepeat: undefined },
      reviewed("unsure", ["coin"]),
    ];
    // Solo lo que aparece al menos dos veces; lo que repetirías, no lo que salió bien.
    expect(whatWorkedBefore(decisions)).toEqual({ total: 3, influences: [{ key: "friends", count: 2 }], feelings: [{ key: "calm", count: 2 }] });
  });

  it("sin nada repetido, no hay nada que contar", () => {
    const decisions = [reviewed("yes", ["friends"]), reviewed("yes", ["data"]), reviewed("yes", ["coin"])];
    expect(whatWorkedBefore(decisions)).toBeUndefined();
  });
});
