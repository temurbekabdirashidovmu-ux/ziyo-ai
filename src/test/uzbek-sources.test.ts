import { describe, expect, it } from "vitest";
import { freezingExplanation, sourceTopic } from "../lib/uzbek-sources";

describe("Uzbek question routing", () => {
  it("recognizes definitions, people and topic requests", () => {
    expect(sourceTopic("Fotosintez nima?", true)).toBe("Fotosintez");
    expect(sourceTopic("Amir Temur kim?", true)).toBe("Amir Temur");
    expect(sourceTopic("Oy haqida qisqacha aytib ber", true)).toBe("Oy");
    expect(sourceTopic("Toshkent haqida ma’lumot ber", true)).toBe("Toshkent");
  });

  it("preserves explicit lookup and contextual questions", () => {
    expect(sourceTopic("Manba qidir: Fotosintez")).toBe("Fotosintez");
    expect(sourceTopic("Fotosintez nima?")).toBeNull();
    expect(sourceTopic("Bu nima?", true)).toBeNull();
    expect(sourceTopic("Suv nega muzlaydi?", true)).toBeNull();
    expect(freezingExplanation("Suv nega muzlaydi?")).toContain("0 °C");
    expect(freezingExplanation("Suv nega qaynaydi?")).toBeNull();
  });
});
