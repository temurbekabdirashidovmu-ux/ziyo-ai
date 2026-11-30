import type { ChatTurn } from "./chat-limits";

import type { AnswerLanguage, ModelMode } from "./model-options";

export type BrowserModelRequest = {
  messages: ChatTurn[];
  mode: ModelMode;
  language: AnswerLanguage;
};

type ModelEvent =
  | { type: "loading" | "generating" | "done" | "error" | "activity" | "language_error" }
  | { type: "delta"; delta: string }
  | { type: "progress"; percent: number };

export class UzbekAnswerError extends Error {}

export type BrowserModelStatus = { phase: "loading" | "generating"; percent?: number };

let worker: Worker | undefined;
let busy = false;
let workerMode: ModelMode | undefined;

export async function generateInBrowser(
  request: BrowserModelRequest,
  signal: AbortSignal,
  onStatus: (status: BrowserModelStatus) => void,
  onDelta: (delta: string) => void,
): Promise<void> {
  signal.throwIfAborted();
  if (busy) throw new Error("The model is busy");
  if (worker && workerMode !== request.mode) {
    worker.terminate();
    worker = undefined;
  }
  workerMode = request.mode;
  const active = worker ??= new Worker(new URL("./browser-model.worker.ts", import.meta.url), {
    type: "module",
  });
  busy = true;
  try {
    await new Promise<void>((resolve, reject) => {
      let timer: ReturnType<typeof setTimeout>;
      const dispose = () => {
        clearTimeout(timer);
        active.removeEventListener("message", onMessage);
        active.removeEventListener("error", onError);
        signal.removeEventListener("abort", onAbort);
      };
      const onAbort = () => {
        dispose();
        active.terminate();
        worker = undefined;
        reject(signal.reason);
      };
      const onError = () => {
        dispose();
        active.terminate();
        worker = undefined;
        reject(new Error("Browser model failed"));
      };
      const watch = () => {
        clearTimeout(timer);
        timer = setTimeout(onError, 90_000);
      };
      const onMessage = ({ data }: MessageEvent<ModelEvent>) => {
        watch();
        switch (data.type) {
          case "loading": onStatus({ phase: "loading" }); break;
          case "progress": onStatus({ phase: "loading", percent: data.percent }); break;
          case "generating": onStatus({ phase: "generating" }); break;
          case "delta": onDelta(data.delta); break;
          case "done": dispose(); resolve(); break;
          case "activity": break;
          case "language_error": dispose(); reject(new UzbekAnswerError()); break;
          case "error": onError(); break;
        }
      };
      active.addEventListener("message", onMessage);
      active.addEventListener("error", onError);
      signal.addEventListener("abort", onAbort, { once: true });
      watch();
      active.postMessage(request);
    });
  } finally {
    busy = false;
  }
}
