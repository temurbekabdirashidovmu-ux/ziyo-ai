import { describe, expect, it } from "vitest";
import { calculateAnswer } from "../lib/calculator";

describe("chat calculator", () => {
  it("answers short arithmetic questions in Uzbek", () => {
    expect(calculateAnswer("2 + 2 nechaga teng?")).toBe("Hisob natijasi: **4**");
    expect(calculateAnswer("Hisobla: (24 + 16) × 3 ÷ 4")).toBe("Hisob natijasi: **30**");
  });

  it("respects precedence and unary signs", () => {
    expect(calculateAnswer("2 + 3 * -4")).toBe("Hisob natijasi: **-10**");
  });

  it("handles zero division and leaves other questions to the model", () => {
    expect(calculateAnswer("2 ÷ 0")).toBe("Nolga bo‘lish mumkin emas.");
    expect(calculateAnswer("0/0")).toBe("Nolga bo‘lish mumkin emas.");
    expect(calculateAnswer("What does 2 + 2 mean?")).toBeNull();
    expect(calculateAnswer("2 + (3 * 4")).toBeNull();
  });
});
