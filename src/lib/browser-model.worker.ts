import { env, pipeline, TextStreamer, type TextGenerationPipeline } from "@huggingface/transformers";
import type { BrowserModelRequest } from "./browser-model";
import { looksLikeWrongUzbekLanguage } from "./uzbek-answer";
import { ANSWER_LANGUAGES, MODEL_OPTIONS } from "./model-options";

env.allowLocalModels = false;
env.backends.onnx.wasm!.numThreads = 1;

let model: Promise<TextGenerationPipeline> | undefined;

self.onmessage = async ({ data }: MessageEvent<BrowserModelRequest>) => {
  try {
    if (!model) {
      self.postMessage({ type: "loading" });
      model = pipeline("text-generation", MODEL_OPTIONS[data.mode].id, {
        device: "wasm",
        dtype: "q8",
        progress_callback: (event) => {
          if (event.status === "progress" && event.file.endsWith(".onnx")) {
            self.postMessage({ type: "progress", percent: Math.min(100, Math.floor(event.progress)) });
          }
        },
      }).catch((error) => {
        model = undefined;
        throw error;
      });
    }
    const generator = await model;
    self.postMessage({ type: "generating" });
    const outputLimit = data.mode === "strong" ? 512 : 256;
    const language = ANSWER_LANGUAGES[data.language].instruction;
    if (data.language === "uz") {
      const latest = data.messages.at(-1);
      if (!latest) throw new Error("Missing user message");
      const instruction = "Siz Ziyo AI yordamchisisiz. Savolga o‘zbek tilida, lotin yozuvida javob bering. Javob aniq, tabiiy va tushunarli bo‘lsin. Bilmagan narsangizni ochiq ayting.";
      const examples = [
        { role: "user", content: "Kamalak qanday paydo bo‘ladi?" },
        { role: "assistant", content: "Kamalak quyosh nuri yomg‘ir tomchilarida sinib, ranglarga ajralganda paydo bo‘ladi." },
        { role: "user", content: "Kitob o‘qishning qanday foydasi bor?" },
        { role: "assistant", content: "Kitob o‘qish so‘z boyligini oshiradi, tafakkurni rivojlantiradi va yangi bilim beradi." },
      ];
      const attempts = [
        { history: data.messages.slice(0, -1), guidance: "Javobni o‘zbek tilida, lotin yozuvida yozing." },
        { history: [], guidance: "Faqat o‘zbek tilida javob bering. Birinchi gapni savolga bevosita javob bilan boshlang." },
      ];
      for (const { history, guidance } of attempts) {
        let answer = "";
        await generator([
          { role: "system", content: instruction },
          ...examples,
          ...history,
          { role: "user", content: `Savol yoki topshiriq: ${latest.content}\n${guidance} Tarjima yoki boshqa tildagi misol so‘ralsa, uni o‘sha tilda yozing.` },
        ], {
          max_new_tokens: outputLimit,
          do_sample: false,
          streamer: new TextStreamer(generator.tokenizer, {
            skip_prompt: true,
            skip_special_tokens: true,
            callback_function: (delta) => {
              answer += delta;
              self.postMessage({ type: "activity" });
            },
          }),
        });
        const expectsForeignText = /tarjima|inglizcha|nemischa|ruscha|turkcha|in english|translate/iu.test(latest.content);
        if (answer.trim() && (expectsForeignText || !looksLikeWrongUzbekLanguage(answer))) {
          self.postMessage({ type: "delta", delta: answer });
          self.postMessage({ type: "done" });
          return;
        }
      }
      self.postMessage({ type: "language_error" });
      return;
    }

    await generator([
      { role: "system", content: `You are Ziyo AI. Answer in ${language}. Preserve code and quoted examples. Be accurate and concise.` },
      ...data.messages,
    ], {
      max_new_tokens: outputLimit,
      do_sample: false,
      streamer: new TextStreamer(generator.tokenizer, {
        skip_prompt: true,
        skip_special_tokens: true,
        callback_function: (delta) => self.postMessage({ type: "delta", delta }),
      }),
    });
    self.postMessage({ type: "done" });
  } catch {
    self.postMessage({ type: "error" });
  }
};
