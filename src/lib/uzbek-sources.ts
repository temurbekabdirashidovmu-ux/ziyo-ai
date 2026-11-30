const SEARCH_PREFIX = /^(?:manba(?:dan)?\s+qidir|vikidan\s+qidir)\s*:\s*/iu;
const WIKI = "https://uz.wikipedia.org";

export function sourceTopic(message: string): string | null {
  if (!SEARCH_PREFIX.test(message)) return null;
  return message.replace(SEARCH_PREFIX, "").trim();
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

export async function findUzbekSource(topic: string, signal: AbortSignal): Promise<string> {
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
  const page = pages.find((item) => normalize(item.title ?? "") === name) ?? pages[0];
  if (!page?.title || !page.extract) {
    return "O‘zbekcha Vikipediyada bu mavzu bo‘yicha qisqa ma’lumot topilmadi. Mavzu nomini qisqartirib ko‘ring.";
  }

  const title = markdownText(page.title);
  const extract = markdownText(page.extract.trim().replace(/\n{3,}/gu, "\n\n"));
  return `**${title}**\n\n${extract}\n\n[Manba: O‘zbekcha Vikipediya · ${title}](${WIKI}/?curid=${page.pageid})`;
}
