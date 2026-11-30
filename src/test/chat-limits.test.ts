import { describe, expect, it } from "vitest";
import { chatRequestSchema, MAX_MESSAGE_CHARS, MAX_HISTORY_MESSAGES, trimHistory } from "@/lib/chat-limits";

describe("chat input limits", () => {
  it("accepts a normal question", () => {
    expect(chatRequestSchema.safeParse({ messages: [{ role: "user", content: "Salom" }] }).success).toBe(true);
  });
  it("rejects a message over the character limit", () => {
    const content = "a".repeat(MAX_MESSAGE_CHARS + 1);
    expect(chatRequestSchema.safeParse({ messages: [{ role: "user", content }] }).success).toBe(false);
  });
  it("rejects an empty message", () => {
    expect(chatRequestSchema.safeParse({ messages: [{ role: "user", content: "   " }] }).success).toBe(false);
  });
  it("trims history to the newest turns starting with a user turn", () => {
    const turns = Array.from({ length: 50 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `m${i}` }) as const);
    const out = trimHistory([...turns]);
    expect(out.length).toBeLessThanOrEqual(MAX_HISTORY_MESSAGES);
    expect(out[0]?.role).toBe("user");
    expect(out.at(-1)?.content).toBe("m49");
  });
});
