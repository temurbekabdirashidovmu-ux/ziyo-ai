import { describe, expect, it } from "vitest";
import { looksLikeWrongUzbekLanguage } from "../lib/uzbek-answer";

describe("Uzbek answer language check", () => {
  it("flags clear English fallback", () => {
    expect(looksLikeWrongUzbekLanguage("I apologize, but I don't see any specific question or topic. Could you explain it?")).toBe(true);
  });

  it("allows Uzbek explanations and embedded English examples", () => {
    expect(looksLikeWrongUzbekLanguage("Suv harorati pasayganda muzlaydi.")).toBe(false);
    expect(looksLikeWrongUzbekLanguage("Inglizcha misol: “How are you today?” Bu salomlashish uchun ishlatiladi.")).toBe(false);
  });
});
