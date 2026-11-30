import type { ChatTurn } from "./chat-limits";

type ModelEvent =
  | { type: "loading" | "generating" | "done" | "error" }
  | { type: "delta"; delta: string };

let worker: Worker | undefined;
let busy = false;

export async function generateInBrowser(
  messages: ChatTurn[],
  signal: AbortSignal,
  onStatus: (loading: boolean) => void,
  onDelta: (delta: string) => void,
): Promise<void> {
  signal.throwIfAborted();
  if (busy) throw new Error("The model is busy");
  const active = worker ??= new Worker(new URL("./browser-model.worker.ts", import.meta.url), {
    type: "module",
  });
  busy = true;
  try {
    await new Promise<void>((resolve, reject) => {
      const dispose = () => {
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
      const onMessage = ({ data }: MessageEvent<ModelEvent>) => {
        switch (data.type) {
          case "loading": onStatus(true); break;
          case "generating": onStatus(false); break;
          case "delta": onDelta(data.delta); break;
          case "done": dispose(); resolve(); break;
          case "error": onError(); break;
        }
      };
      active.addEventListener("message", onMessage);
      active.addEventListener("error", onError);
      signal.addEventListener("abort", onAbort, { once: true });
      active.postMessage(messages);
    });
  } finally {
    busy = false;
  }
}
