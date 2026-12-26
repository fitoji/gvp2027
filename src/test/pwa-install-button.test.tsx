import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PwaInstallButton } from "../components/PwaInstallButton";

type InstallPromptWindow = Window & { __gvpInstallPrompt?: unknown };

describe("PwaInstallButton", () => {
  beforeEach(() => {
    delete (window as InstallPromptWindow).__gvpInstallPrompt;
  });

  it("uses the install prompt captured before hydration", async () => {
    const prompt = vi.fn(() => Promise.resolve());
    const event = Object.assign(new Event("beforeinstallprompt"), {
      prompt,
      userChoice: Promise.resolve({ outcome: "accepted" as const }),
    });
    (window as InstallPromptWindow).__gvpInstallPrompt = event;

    render(<PwaInstallButton />);
    fireEvent.click(screen.getByRole("button", { name: /instalar/i }));

    await waitFor(() => expect(prompt).toHaveBeenCalledTimes(1));
    expect((window as InstallPromptWindow).__gvpInstallPrompt).toBeNull();
  });

  it("closes the manual install help with Escape", () => {
    render(<PwaInstallButton />);

    fireEvent.click(screen.getByRole("button", { name: /instalar/i }));
    expect(screen.getByText(/Instalar #GVP2027/)).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByText(/Instalar #GVP2027/)).not.toBeInTheDocument();
  });
});
