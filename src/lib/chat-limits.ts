import { z } from "zod";

export const MAX_MESSAGE_CHARS = 4000;
export const MAX_HISTORY_MESSAGES = 30;
export const MAX_TOTAL_CHARS = 40000;

export const chatRequestSchema = z
  .object({
    messages: z
      .array(
        z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string().trim().min(1).max(MAX_MESSAGE_CHARS * 3),
        }),
      )
      .min(1)
      .max(MAX_HISTORY_MESSAGES),
  })
  .refine((d) => d.messages[d.messages.length - 1]?.role === "user", "last message must be from user")
  .refine(
    (d) => (d.messages[d.messages.length - 1]?.content.length ?? 0) <= MAX_MESSAGE_CHARS,
    "message too long",
  )
  .refine(
    (d) => d.messages.reduce((n, m) => n + m.content.length, 0) <= MAX_TOTAL_CHARS,
    "history too long",
  );

export type ChatTurn = { role: "user" | "assistant"; content: string };

/** Keep the newest turns within limits, always starting with a user turn. */
export function trimHistory(turns: ChatTurn[]): ChatTurn[] {
  let out = turns.slice(-MAX_HISTORY_MESSAGES);
  while (out.reduce((n, m) => n + m.content.length, 0) > MAX_TOTAL_CHARS && out.length > 1) {
    out = out.slice(1);
  }
  while (out.length > 1 && out[0]?.role !== "user") out = out.slice(1);
  return out;
}
