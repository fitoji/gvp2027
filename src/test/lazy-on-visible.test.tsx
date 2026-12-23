import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LazyOnVisible } from "../components/LazyOnVisible";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("LazyOnVisible", () => {
  it("waits until the placeholder enters the viewport before rendering children", () => {
    let callback: IntersectionObserverCallback = () => {};
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(observerCallback: IntersectionObserverCallback) {
          callback = observerCallback;
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );

    render(
      <LazyOnVisible className="min-h-[200px]">
        <p>contenido diferido</p>
      </LazyOnVisible>,
    );
    expect(screen.queryByText("contenido diferido")).toBeNull();

    act(() => {
      callback([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
    });

    expect(screen.getByText("contenido diferido")).toBeInTheDocument();
  });

  it("renders immediately when IntersectionObserver is unavailable", () => {
    vi.stubGlobal("IntersectionObserver", undefined);

    render(
      <LazyOnVisible className="min-h-[200px]">
        <p>contenido diferido</p>
      </LazyOnVisible>,
    );

    expect(screen.getByText("contenido diferido")).toBeInTheDocument();
  });
});
