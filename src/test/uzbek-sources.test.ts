import { describe, expect, it } from "vitest";
import { freezingExplanation, sourceFollowup, sourceTopic } from "../lib/uzbek-sources";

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

describe("follow-ups on cited answers", () => {
  const link = "[Manba: O‘zbekcha Vikipediya · Oy](https://uz.wikipedia.org/?curid=10)";
  const answer = `**Oy**\n\nUshbu maqola Yer yo‘ldoshi haqidadir\\.\n\nOy Yerning tabiiy yo‘ldoshi\\. U Yer atrofida aylanadi\\.\n\n${link}`;

  it("returns the same citation and shortens the encyclopedia text", () => {
    expect(sourceFollowup("Manbasi qani?", answer)).toBe(link);
    expect(sourceFollowup("Qisqaroq ayt", answer)).toBe(`Oy Yerning tabiiy yo‘ldoshi\\.\n\n${link}`);
  });

  it("ignores unrelated requests and unsupported sources", () => {
    expect(sourceFollowup("Oy nechta?", answer)).toBeNull();
    expect(sourceFollowup("Manbasi qani?", "Mana, oddiy javob.")).toBeNull();
    expect(sourceFollowup("Manbasi qani?", answer.replace("uz.wikipedia.org", "example.com"))).toBeNull();
  });
});
