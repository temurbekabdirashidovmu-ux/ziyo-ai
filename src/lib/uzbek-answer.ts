const ENGLISH_WORDS = new Set(
  "a an the is are was were be been to of in for from and or it its this that you your i can could would will with when how what why at as do does not by if see sorry apologize help today water freezes because below temperature".split(" "),
);

export function looksLikeWrongUzbekLanguage(answer: string): boolean {
  const prose = answer
    .replace(/```[\s\S]*?```/gu, "")
    .replace(/`[^`]*`/gu, "")
    .replace(/["“][^"”]*["”]/gu, "");
  const words = prose.toLowerCase().match(/[\p{L}]+/gu) ?? [];
  if (words.length < 4) return false;
  const english = words.filter((word) => ENGLISH_WORDS.has(word)).length;
  const cyrillic = words.filter((word) => /\p{Script=Cyrillic}/u.test(word)).length;
  return english >= 3 && english / words.length >= 0.35 || cyrillic / words.length > 0.5;
}
