// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useSetIdeaReaction } from "@modules/recommendations/ui/ideaReactions";
import { createTestClient, withClient } from "../../../helpers/queryClient";

afterEach(() => vi.unstubAllGlobals());

describe("useSetIdeaReaction", () => {
  // RF-47: «Me gusta» y, al momento, «En una semana». El servidor lee la idea antes de escribirla: si la
  // primera petición llega después, borra la fecha. Los cambios de una misma idea salen de uno en uno.
  it("no envía el cambio siguiente de la misma idea hasta que el servidor responde al anterior", async () => {
    const sent: string[] = [];
    const pending: Array<() => void> = [];
    vi.stubGlobal("fetch", vi.fn((_url: string, init: RequestInit) => {
      sent.push(String(init.body));
      return new Promise<Response>((resolve) => pending.push(() => resolve(new Response("{}", { status: 200 }))));
    }));
    const client = createTestClient();
    const { result } = renderHook(() => useSetIdeaReaction(), { wrapper: ({ children }: { children: ReactNode }) => withClient(<>{children}</>, client) });

    const like = result.current("cat-1", "finanzas.1", "saved");
    const plan = result.current("cat-1", "finanzas.1", "saved", "2026-12-30");
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(sent).toHaveLength(1);

    pending[0]();
    await vi.waitFor(() => expect(sent).toHaveLength(2));
    expect(sent[1]).toContain('"plannedFor":"2026-12-30"');
    pending[1]();
    expect(await Promise.all([like, plan])).toEqual([true, true]);
  });
});
