import { env, pipeline, TextStreamer, type TextGenerationPipeline } from "@huggingface/transformers";
import type { BrowserModelRequest } from "./browser-model";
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
    const streamer = new TextStreamer(generator.tokenizer, {
      skip_prompt: true,
      skip_special_tokens: true,
      callback_function: (delta) => self.postMessage({ type: "delta", delta }),
    });
    await generator([
      {
        role: "system",
        content: `You are Ziyo AI. Answer in ${ANSWER_LANGUAGES[data.language].instruction} by default. Honor explicit requests for another language or translation. Preserve code and quoted examples. Give a clear, useful answer. Explain difficult topics in steps. If you do not know, state your uncertainty. Do not invent facts.`,
      },
      ...data.messages,
    ], { max_new_tokens: data.mode === "strong" ? 512 : 256, do_sample: false, streamer });
    self.postMessage({ type: "done" });
  } catch {
    self.postMessage({ type: "error" });
  }
};
