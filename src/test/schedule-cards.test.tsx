import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ScheduleCards } from "../routes/index";

describe("Schedule cards", () => {
  it("shows the three program slots with their exact copy and icon", () => {
    render(<ScheduleCards />);

    const cards = [
      ["Buen día gordos #GVP", "Todas las mañanas", "Arrancá el día cargando con los clásicos.", "☕"],
      ["Tardes Pioladoras", "De 14 a 18", "Hits, humor y nada de productividad.", "🌞"],
      ["Modo Espiral", "Después de las 00", "Para los insomnes del archipiélago.", "🌙"],
    ];

    for (const [title, slot, description, icon] of cards) {
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
      expect(screen.getByText(slot)).toBeInTheDocument();
      expect(screen.getByText(description)).toBeInTheDocument();
      expect(screen.getByText(icon)).toBeInTheDocument();
    }
  });
});
