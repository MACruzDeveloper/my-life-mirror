// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render } from "@testing-library/react";

const setOption = vi.fn();
const dispose = vi.fn();
const init = vi.fn(() => ({ setOption, resize: vi.fn(), dispose }));
vi.mock("echarts/core", () => ({ use: vi.fn(), init: (...args: unknown[]) => init(...(args as [])) }));

import { useEChart } from "@shared/ui/charts/useEChart";

function Chart({ option }: { option: Record<string, unknown> }) {
  const ref = useEChart(option);
  return <div ref={ref} />;
}

describe("useEChart", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    init.mockClear();
    setOption.mockClear();
  });

  it("no dibuja un gráfico fuera de la pantalla hasta que se acerca a ella, y entonces con la última opción", () => {
    let reveal: () => void = () => {};
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          reveal = () => callback([{ isIntersecting: true }]);
        }
        observe() {}
        disconnect() {}
      },
    );
    const { rerender } = render(<Chart option={{ a: 1 }} />);
    rerender(<Chart option={{ a: 2 }} />);
    expect(init).not.toHaveBeenCalled();

    act(() => reveal());
    expect(init).toHaveBeenCalledOnce();
    expect(setOption).toHaveBeenLastCalledWith({ a: 2 }, { notMerge: true });
  });
});
