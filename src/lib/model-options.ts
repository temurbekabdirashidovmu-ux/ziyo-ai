export const MODEL_OPTIONS = {
  light: { label: "Yengil", size: "512 MB", id: "onnx-community/Qwen2.5-0.5B-Instruct" },
  strong: { label: "Kuchliroq", size: "1,58 GB", id: "onnx-community/Qwen2.5-1.5B-Instruct" },
} as const;

export const ANSWER_LANGUAGES = {
  uz: { label: "O‘zbekcha", instruction: "Uzbek in Latin script" },
  en: { label: "Inglizcha", instruction: "English" },
  ru: { label: "Ruscha", instruction: "Russian" },
  de: { label: "Nemischa", instruction: "German" },
  tr: { label: "Turkcha", instruction: "Turkish" },
} as const;

export type ModelMode = keyof typeof MODEL_OPTIONS;
export type AnswerLanguage = keyof typeof ANSWER_LANGUAGES;
