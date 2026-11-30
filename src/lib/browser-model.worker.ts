import { env, pipeline, TextStreamer, type TextGenerationPipeline } from "@huggingface/transformers";
import type { ChatTurn } from "./chat-limits";

env.allowLocalModels = false;
env.backends.onnx.wasm!.numThreads = 1;

let model: Promise<TextGenerationPipeline> | undefined;

self.onmessage = async ({ data }: MessageEvent<ChatTurn[]>) => {
  try {
    if (!model) {
      self.postMessage({ type: "loading" });
      model = pipeline("text-generation", "onnx-community/Qwen2.5-0.5B-Instruct", {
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
    const streamer = new TextStreamer(generator.tokenizer, {
      skip_prompt: true,
      skip_special_tokens: true,
      callback_function: (delta) => self.postMessage({ type: "delta", delta }),
    });
    await generator([
      { role: "system", content: "You are Ziyo AI. Your default answer language is Uzbek, written in Latin script (o‘zbek tili, lotin yozuvi). Reply in Uzbek even if the question is in another language, unless the user explicitly requests a different answer language, translation, or language exercise. Honor explicit language requests wherever you can. Preserve code and quoted foreign-language examples. Keep answers concise. If you are unsure about a language or fact, say so. For example, when the user says \"Salom\" or \"Hello\", you can reply \"Salom! Qanday yordam bera olaman?\"." },
      ...data,
    ], { max_new_tokens: 256, do_sample: false, streamer });
    self.postMessage({ type: "done" });
  } catch {
    self.postMessage({ type: "error" });
  }
};
