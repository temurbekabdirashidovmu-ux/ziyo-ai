import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatStatus } from "ai";
import { AlertCircle, BookOpen, Calculator, Code2, Languages, RotateCcw } from "lucide-react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Button } from "@/components/ui/button";
import { MAX_MESSAGE_CHARS, trimHistory } from "@/lib/chat-limits";
import { chatErrorMessages, type ChatErrorCode } from "@/lib/chat-errors";
import { newId, saveMessages, type StoredMessage, type Thread } from "@/lib/chat-store";
import { ZiyoLogo } from "./logo";

const STARTERS = [
  { icon: Languages, label: "Ingliz tili", prompt: "Ingliz tilida \"Present Perfect\" zamonini oddiy misollar bilan tushuntirib ber." },
  { icon: BookOpen, label: "Nemis tili", prompt: "Nemis tilida o‘zimni tanishtirish uchun 10 ta foydali ibora va ularning tarjimasini yoz." },
  { icon: Calculator, label: "Matematika", prompt: "x² − 5x + 6 = 0 tenglamani bosqichma-bosqich yech." },
  { icon: Code2, label: "Dasturlash", prompt: "Python’da ro‘yxatdagi takroriy elementlarni olib tashlovchi funksiya yozib, tushuntirib ber." },
];

type Props = { threadId: string; thread: Thread | undefined };

async function readSse(res: Response, onDelta: (t: string) => void): Promise<ChatErrorCode | null> {
  const reader = res.body?.getReader();
  if (!reader) return "unknown";
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      let ev: { type?: string; delta?: string; error?: { code?: string } };
      try {
        ev = JSON.parse(data);
      } catch {
        continue;
      }
      if (ev.type === "response.output_text.delta" && typeof ev.delta === "string") onDelta(ev.delta);
      else if (ev.type === "error" || ev.type === "response.failed") {
        const c = ev.error?.code ?? "";
        return c.includes("rate") ? "rate_limited" : c.includes("payment") ? "payment_required" : "unknown";
      }
    }
  }
  return null;
}

export function ChatView({ threadId, thread }: Props) {
  const [messages, setMessages] = useState<StoredMessage[]>(() => thread?.messages ?? []);
  const [status, setStatus] = useState<ChatStatus>("ready");
  const [error, setError] = useState<ChatErrorCode | null>(null);
  const [text, setText] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    taRef.current?.focus();
    return () => abortRef.current?.abort();
  }, []);

  const send = useCallback(
    async (content: string, base: StoredMessage[]) => {
      const trimmed = content.trim();
      if (!trimmed || trimmed.length > MAX_MESSAGE_CHARS) return;
      setError(null);
      const userMsg: StoredMessage = { id: newId(), role: "user", content: trimmed };
      const history = [...base.filter((m) => !m.error), userMsg];
      setMessages(history);
      saveMessages(threadId, history);
      setText("");
      setStatus("submitted");
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      const assistantId = newId();
      let answer = "";
      let code: ChatErrorCode | null = null;
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: trimHistory(history.map(({ role, content: c }) => ({ role, content: c }))),
          }),
          signal: ctrl.signal,
        });
        if (!res.ok) {
          const j = (await res.json().catch(() => ({}))) as { error?: ChatErrorCode };
          code = j.error && j.error in chatErrorMessages ? j.error : "unknown";
        } else {
          code = await readSse(res, (d) => {
            answer += d;
            setStatus("streaming");
            setMessages([...history, { id: assistantId, role: "assistant", content: answer }]);
          });
          if (!code && !answer) code = "unknown";
        }
      } catch (e) {
        if (!(e instanceof DOMException && e.name === "AbortError")) code = "network";
      }
      abortRef.current = null;
      const final = answer ? [...history, { id: assistantId, role: "assistant" as const, content: answer }] : history;
      setMessages(final);
      saveMessages(threadId, final);
      setError(code);
      setStatus(code ? "error" : "ready");
      taRef.current?.focus();
    },
    [threadId],
  );

  const busy = status === "submitted" || status === "streaming";
  const tooLong = text.length > MAX_MESSAGE_CHARS;
  const lastUser = [...messages].reverse().find((m) => m.role === "user");

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Conversation className="min-h-0 flex-1">
        <ConversationContent className="mx-auto w-full max-w-3xl gap-6 px-4 py-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center pt-6 text-center sm:pt-14">
              <ZiyoLogo className="size-16 shadow-elegant rounded-2xl" />
              <h1 className="mt-5 font-display text-3xl text-foreground sm:text-4xl">Salom! Men Ziyo AI.</h1>
              <p className="mt-2 max-w-md text-muted-foreground">
                Istalgan savolingizni o‘zbek, rus, ingliz yoki nemis tilida bering — shu tilda javob beraman.
              </p>
              <div className="mt-8 grid w-full gap-3 sm:grid-cols-2">
                {STARTERS.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => void send(s.prompt, messages)}
                    className="group flex items-start gap-3 rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary/40 hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <s.icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-foreground">{s.label}</span>
                      <span className="mt-1 block text-sm text-muted-foreground">{s.prompt}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <Message from={m.role} key={m.id}>
                <MessageContent>
                  {m.role === "assistant" ? (
                    <MessageResponse>{m.content}</MessageResponse>
                  ) : (
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  )}
                </MessageContent>
              </Message>
            ))
          )}
          {status === "submitted" && (
            <div role="status" aria-live="polite">
              <Shimmer>O‘ylayapman…</Shimmer>
            </div>
          )}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-foreground"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p>{chatErrorMessages[error]}</p>
                {lastUser && error !== "invalid_input" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-3"
                    onClick={() => void send(lastUser.content, messages.slice(0, messages.lastIndexOf(lastUser)))}
                  >
                    <RotateCcw className="size-4" aria-hidden="true" /> Qayta urinish
                  </Button>
                )}
              </div>
            </div>
          )}
        </ConversationContent>
        <ConversationScrollButton aria-label="Pastga o‘tish" />
      </Conversation>

      <div className="border-t bg-background/90 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
        <div className="mx-auto w-full max-w-3xl">
          <PromptInput onSubmit={(msg) => void send(msg.text ?? text, messages)} className="bg-card">
            <PromptInputTextarea
              ref={taRef}
              value={text}
              onChange={(e) => setText(e.currentTarget.value)}
              placeholder="Savolingizni yozing…"
              aria-label="Xabar"
              enterKeyHint="send"
              maxLength={MAX_MESSAGE_CHARS + 500}
            />
            <PromptInputFooter className="justify-between">
              <span className={`pl-2 text-xs ${tooLong ? "text-destructive" : "text-muted-foreground"}`} aria-live="polite">
                {text.length > MAX_MESSAGE_CHARS * 0.8 ? `${text.length}/${MAX_MESSAGE_CHARS}` : "Enter — yuborish · Shift+Enter — yangi qator"}
              </span>
              <PromptInputSubmit
                status={status}
                disabled={!busy && (!text.trim() || tooLong)}
                onStop={() => abortRef.current?.abort()}
                aria-label={busy ? "To‘xtatish" : "Yuborish"}
              />
            </PromptInputFooter>
          </PromptInput>
        </div>
      </div>
    </div>
  );
}
