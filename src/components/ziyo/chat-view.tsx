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
import { ANSWER_LANGUAGES, MODEL_OPTIONS, type AnswerLanguage, type ModelMode } from "@/lib/model-options";
import { findUzbekSource, freezingExplanation, sourceFollowup, sourceTopic } from "@/lib/uzbek-sources";
import { calculateAnswer } from "@/lib/calculator";
import { generateInBrowser, UzbekAnswerError, type BrowserModelStatus } from "@/lib/browser-model";
import { MAX_MESSAGE_CHARS, trimHistory } from "@/lib/chat-limits";
import { chatErrorMessages, type ChatErrorCode } from "@/lib/chat-errors";
import { newId, saveMessages, type StoredMessage, type Thread } from "@/lib/chat-store";
import { ZiyoLogo } from "./logo";

const STARTERS = [
  { icon: Languages, label: "Ingliz tili", prompt: "Ingliz tilida \"Present Perfect\" zamonini oddiy misollar bilan tushuntirib ber." },
  { icon: BookOpen, label: "Nemis tili", prompt: "Nemis tilida o‘zimni tanishtirish uchun 10 ta foydali ibora va ularning tarjimasini yoz." },
  { icon: BookOpen, label: "O‘zbekcha manba", prompt: "Manba qidir: Fotosintez" },
  { icon: Calculator, label: "Matematika", prompt: "Hisobla: (24 + 16) × 3 ÷ 4" },
  { icon: Code2, label: "Dasturlash", prompt: "Python’da ro‘yxatdagi takroriy elementlarni olib tashlovchi funksiya yozib, tushuntirib ber." },
];

const UZBEK_GREETING = /^(salom|assalomu alaykum|assalom alaykum|assalom)[!.,?\s]*$/iu;

type Props = { threadId: string; thread: Thread | undefined };

export function ChatView({ threadId, thread }: Props) {
  const [messages, setMessages] = useState<StoredMessage[]>(() => thread?.messages ?? []);
  const [status, setStatus] = useState<ChatStatus>("ready");
  const [error, setError] = useState<ChatErrorCode | null>(null);
  const [modelStatus, setModelStatus] = useState<BrowserModelStatus | null>(null);
  const [mode, setMode] = useState<ModelMode>("light");
  const [language, setLanguage] = useState<AnswerLanguage>("uz");
  const [text, setText] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    taRef.current?.focus();
    return () => {
      const pending = abortRef.current;
      abortRef.current = null;
      pending?.abort();
    };
  }, []);

  const send = useCallback(
    async (content: string, base: StoredMessage[]) => {
      const trimmed = content.trim();
      const explicitTopic = sourceTopic(trimmed);
      const topic = explicitTopic ?? sourceTopic(trimmed, language === "uz");
      if (abortRef.current || !trimmed || trimmed.length > MAX_MESSAGE_CHARS) return;
      setError(null);
      const userMsg: StoredMessage = { id: newId(), role: "user", content: trimmed };
      const history = [...base.filter((m) => !m.error), userMsg];
      setMessages(history);
      saveMessages(threadId, history);
      setText("");
      const previous = base.at(-1);
      const sourcedReply = sourceFollowup(trimmed, previous?.role === "assistant" ? previous.content : undefined);
      const quickReply = language === "uz"
        ? UZBEK_GREETING.test(trimmed) ? "Salom! Qanday yordam bera olaman?" : calculateAnswer(trimmed) ?? freezingExplanation(trimmed) ?? sourcedReply
        : null;
      if (quickReply) {
        const reply = [...history, {
          id: newId(),
          role: "assistant" as const,
          content: quickReply,
        }];
        setMessages(reply);
        saveMessages(threadId, reply);
        setStatus("ready");
        taRef.current?.focus();
        return;
      }
      setStatus("submitted");
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      const assistantId = newId();
      let answer = "";
      let code: ChatErrorCode | null = null;
      let searching = topic !== null;
      try {
        if (topic !== null) {
          answer = await findUzbekSource(topic, ctrl.signal, explicitTopic === null) ?? "";
        }
        searching = false;
        if (!answer && !ctrl.signal.aborted) {
          const context = trimHistory(
            history.slice(mode === "strong" ? -9 : -5).map(({ role, content }) => ({ role, content: content.slice(-4000) })),
          );
          await generateInBrowser({ messages: context, mode, language }, ctrl.signal, setModelStatus, (delta) => {
            answer += delta;
            setStatus("streaming");
            setMessages([...history, { id: assistantId, role: "assistant", content: answer }]);
          });
        }
        if (!answer.trim() && !ctrl.signal.aborted) code = "unknown";
      } catch (e) {
        if (!(e instanceof DOMException && e.name === "AbortError")) code = searching ? "source_search" : e instanceof UzbekAnswerError ? "uzbek_answer" : "browser_model";
      }
      if (abortRef.current !== ctrl) return;
      abortRef.current = null;
      setModelStatus(null);
      const final = answer.trim() && !code && !ctrl.signal.aborted
        ? [...history, { id: assistantId, role: "assistant" as const, content: answer.trim() }]
        : history;
      setMessages(final);
      saveMessages(threadId, final);
      setError(code);
      setStatus(code ? "error" : "ready");
      taRef.current?.focus();
    },
    [threadId, mode, language],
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
                «Fotosintez nima?» kabi qisqa mavzu savollarini O‘zbekcha Vikipediyadan qidiraman. Boshqa savollarni qurilmangdagi modelga yuboraman.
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
              {modelStatus?.phase === "loading" ? (
                <div className="max-w-sm space-y-2 text-sm text-muted-foreground">
                  <p>{modelStatus.percent === undefined ? "Model yuklanishi boshlanmoqda…" : modelStatus.percent === 100 ? "Model ishga tushirilmoqda…" : `AI modeli yuklanmoqda · ${modelStatus.percent}%`}</p>
                  <progress className="w-full accent-primary" max={100} value={modelStatus.percent} aria-label="Model yuklanishi" />
                  <p>Birinchi yuklash taxminan {MODEL_OPTIONS[mode].size}. Shu paytda sahifani ochiq qoldiring.</p>
                </div>
              ) : <Shimmer>{lastUser && sourceTopic(lastUser.content, language === "uz") !== null ? "O‘zbekcha manba qidirilmoqda…" : "O‘ylayapman…"}</Shimmer>}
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
          <div className="mb-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <label className="flex items-center gap-2">
              AI rejimi
              <select className="rounded-md border bg-card px-2 py-1 text-foreground" value={mode}
                disabled={busy} onChange={(event) => setMode(event.target.value as ModelMode)}>
                {Object.entries(MODEL_OPTIONS).map(([key, model]) => (
                  <option key={key} value={key}>{model.label} · {model.size}</option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2">
              Javob tili
              <select className="rounded-md border bg-card px-2 py-1 text-foreground" value={language}
                disabled={busy} onChange={(event) => setLanguage(event.target.value as AnswerLanguage)}>
                {Object.entries(ANSWER_LANGUAGES).map(([key, item]) => (
                  <option key={key} value={key}>{item.label}</option>
                ))}
              </select>
            </label>
          </div>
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
