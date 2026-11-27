import { describe, expect, it } from "vitest";
import { hashForPage, PAGES, pageFromHash } from "../routes";
import type { Page } from "../../types";

describe("rutas", () => {
  it("ida y vuelta para todas las páginas", () => {
    for (const page of Object.keys(PAGES) as Page[]) {
      expect(pageFromHash(hashForPage(page))).toBe(page);
    }
  });

  it("rutas vacías o desconocidas van a Overview", () => {
    expect(pageFromHash("")).toBe("overview");
    expect(pageFromHash("#/no-existe")).toBe("overview");
  });

  it("ignora query y subrutas", () => {
    expect(pageFromHash("#/tareas?x=1")).toBe("tasks");
    expect(pageFromHash("#/flashcards/abc")).toBe("flashcards");
  });

  it("los paths son únicos", () => {
    const paths = Object.values(PAGES).map((p) => p.path);
    expect(new Set(paths).size).toBe(paths.length);
  });
});
