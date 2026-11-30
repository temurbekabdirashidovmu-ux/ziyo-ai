export type ChatErrorCode =
  | "rate_limited"
  | "payment_required"
  | "not_configured"
  | "permission_denied"
  | "invalid_input"
  | "network"
  | "unknown"
  | "browser_model"
  | "uzbek_answer"
  | "source_search";

/** Uzbek user-facing messages for each failure kind. */
export const chatErrorMessages: Record<ChatErrorCode, string> = {
  rate_limited: "Juda ko‘p so‘rov yuborildi. Bir oz kutib, qaytadan urinib ko‘ring.",
  payment_required: "AI xizmati uchun kreditlar tugagan. Loyiha egasi balansni to‘ldirishi kerak.",
  not_configured: "AI xizmati hali faollashtirilmagan yoki sozlanmagan. Loyiha egasi uni yoqishi kerak.",
  permission_denied: "Ushbu AI modeliga kirish ruxsati yo‘q. Loyiha egasi sozlamalarni tekshirishi kerak.",
  invalid_input: "Xabar juda uzun yoki noto‘g‘ri. Qisqartirib, qayta yuboring.",
  network: "Aloqa uzildi. Internetni tekshirib, qayta urinib ko‘ring.",
  source_search: "Vikipediyadan ma’lumot olishning iloji bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.",
  uzbek_answer: "Model o‘zbekcha javob chiqara olmadi. Savolni boshqacha yozing yoki Kuchliroq rejimda urinib ko‘ring.",
  browser_model: "AI modeli ishga tushmadi. Internet aloqasini tekshiring yoki yangilangan Chrome yoki Edge brauzerida urinib ko‘ring.",
  unknown: "Javob olishda xatolik yuz berdi. Qaytadan urinib ko‘ring.",
};

export function statusForCode(code: ChatErrorCode): number {
  return { rate_limited: 429, payment_required: 402, not_configured: 503, permission_denied: 403, invalid_input: 400, network: 504, unknown: 502, browser_model: 503, uzbek_answer: 422, source_search: 502 }[code];
}
