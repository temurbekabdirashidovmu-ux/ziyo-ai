const SEARCH_PREFIX = /^(?:manba(?:dan)?\s+qidir|vikidan\s+qidir)\s*:\s*/iu;
const WIKI = "https://uz.wikipedia.org";

const TOPIC = "[\\p{L}\\p{N}][\\p{L}\\p{N} ’‘ʻʼ'–-]{0,79}";
const ABOUT_QUESTION = new RegExp(
  `^(${TOPIC}?)\\s+haqida\\s+(?:qisqacha\\s+)?(?:ayt(?:ing|ib)?(?:\\s+ber(?:ing)?)?|ma[’‘ʻʼ']lumot\\s+ber(?:ing)?)[.?!]*$`,
  "iu",
);
const DEFINITION_QUESTION = new RegExp(
  `^(${TOPIC}?)\\s+(?:nima(?:\\s+degani)?|kim|qayerda)\\s*\\?$`,
  "iu",
);

export function sourceTopic(message: string, natural = false): string | null {
  const text = message.trim();
  if (SEARCH_PREFIX.test(text)) return text.replace(SEARCH_PREFIX, "").trim();
  if (!natural) return null;

  const topic = (ABOUT_QUESTION.exec(text) ?? DEFINITION_QUESTION.exec(text))?.[1]?.trim();
  if (!topic || topic.split(/\s+/u).length > 4 || /^(?:bu|u|men|sen|biz|ular|mana bu)$/iu.test(topic)) {
    return null;
  }
  return topic;
}

export function freezingExplanation(message: string): string | null {
  if (!/^suv\s+(?:nega|nima uchun)\s+muzlaydi[?!.]*(?:\s+o[’‘ʻʼ']zbekcha\s+bitta\s+gap\s+bilan\s+tushuntir[.!]?)?$/iu.test(message)) {
    return null;
  }
  return "Suv soviganda molekulalari sekinroq harakatlanadi va odatdagi bosimda taxminan 0 °C da tartibli tuzilishga birikib, muz hosil qiladi.\n\n[Manba: USGS Water Science School](https://pubs.usgs.gov/gip/219/gip219.pdf)";
}

type WikiPage = {
  pageid?: number;
  title?: string;
  extract?: string;
  index?: number;
};

function markdownText(value: string): string {
  return value.replace(/[\\`*_{}\[\]()#+.!<>|~]/gu, "\\$&");
}

export async function findUzbekSource(topic: string, signal: AbortSignal, exact = false): Promise<string | null> {
  if (!topic || topic.length > 100) {
    return "Manba qidirish uchun 1–100 belgidan iborat mavzu nomini yozing. Masalan, «Manba qidir: Fotosintez».";
  }
  const query = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: topic,
    gsrnamespace: "0",
    gsrlimit: "4",
    prop: "extracts",
    exintro: "1",
    explaintext: "1",
    exchars: "440",
    exlimit: "max",
    format: "json",
    formatversion: "2",
    origin: "*",
  });
  const response = await fetch(`${WIKI}/w/api.php?${query}`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
  });
  if (!response.ok) throw new Error("Source request failed");
  const result = await response.json() as { error?: unknown; query?: { pages?: WikiPage[] } };
  if (result.error) throw new Error("Source search failed");
  const pages = (result.query?.pages ?? []).filter(
    (page) => Number.isInteger(page.pageid) && page.title && page.extract?.trim(),
  );
  const normalize = (text: string) => text.toLocaleLowerCase("uz")
    .replace(/[’‘ʻʼ']/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const name = normalize(topic);
  pages.sort((a, b) => (a.index ?? Infinity) - (b.index ?? Infinity));
  const page = pages.find((item) => normalize(item.title ?? "") === name) ?? (exact ? undefined : pages[0]);
  if (!page?.title || !page.extract) {
    if (exact) return null;
    return "O‘zbekcha Vikipediyada bu mavzu bo‘yicha qisqa ma’lumot topilmadi. Mavzu nomini qisqartirib ko‘ring.";
  }

  const title = markdownText(page.title);
  const extract = markdownText(page.extract.trim().replace(/\n{3,}/gu, "\n\n"));
  return `**${title}**\n\n${extract}\n\n[Manba: O‘zbekcha Vikipediya · ${title}](${WIKI}/?curid=${page.pageid})`;
}

const SOURCE_FOLLOWUP = /^(?:manba(?:si)?(?:\s+(?:qani|nima|qayerda))?|manba(?:sini)?\s+(?:ber|ko[’‘ʻʼ']rsat)|havola(?:sini)?(?:\s+(?:ber|qani))?)[.!?]*$/iu;
const SHORT_FOLLOWUP = /^(?:qisqaroq|qisqa(?:cha)?|bir gapda|bitta gap(?:da| bilan))(?:\s+(?:ayt|aytib ber|yoz|tushuntir))?[.!?]*$/iu;
const VERIFIED_SOURCE_FOOTER = /\[Manba: [^\n]+\]\((?:https:\/\/uz\.wikipedia\.org\/\?curid=\d+|https:\/\/pubs\.usgs\.gov\/gip\/219\/gip219\.pdf)\)$/u;

export function sourceFollowup(question: string, previousAnswer: string | undefined): string | null {
  if (!previousAnswer) return null;
  const footer = VERIFIED_SOURCE_FOOTER.exec(previousAnswer.trimEnd());
  if (!footer) return null;
  if (SOURCE_FOLLOWUP.test(question.trim())) return footer[0];
  if (!SHORT_FOLLOWUP.test(question.trim())) return null;

  const paragraphs = previousAnswer.slice(0, footer.index).trim().split(/\n\n+/u);
  const prose = paragraphs
    .filter((paragraph) => !paragraph.startsWith("**") && !paragraph.startsWith("Ushbu maqola "))
    .join(" ")
    .replace(/\\([.!?])/gu, "$1");
  if (!prose) return null;

  const sentences = [...new Intl.Segmenter("uz", { granularity: "sentence" }).segment(prose)];
  const sentence = sentences[0]?.segment.trim();
  return sentence ? `${markdownText(sentence)}\n\n${footer[0]}` : null;
}
