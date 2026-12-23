import { describe, expect, it } from "vitest";
import { guessResourceType, normalizeUrl, titleFromUrl } from "../resources";

describe("normalizeUrl", () => {
  it("agrega https cuando falta", () => {
    expect(normalizeUrl("react.dev/learn")).toBe("https://react.dev/learn");
  });
  it("respeta http/https", () => {
    expect(normalizeUrl(" http://example.com ")).toBe("http://example.com/");
  });
  it("rechaza texto que no es URL y protocolos peligrosos", () => {
    expect(normalizeUrl("hola mundo")).toBeNull();
    expect(normalizeUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeUrl("")).toBeNull();
  });
});

describe("guessResourceType", () => {
  it.each([
    ["https://www.youtube.com/watch?v=x", "video"],
    ["https://example.com/apunte.pdf", "doc"],
    ["https://github.com/facebook/react", "tool"],
    ["https://dev.to/post", "article"],
    ["https://example.com", "other"],
  ])("%s → %s", (url, type) => {
    expect(guessResourceType(url)).toBe(type);
  });
});

it("titleFromUrl usa el dominio", () => {
  expect(titleFromUrl("https://www.react.dev/learn")).toBe("react.dev");
});
