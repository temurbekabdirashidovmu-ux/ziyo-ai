import { createFileRoute } from "@tanstack/react-router";
import { useHydrated } from "@tanstack/react-router";
import { AppShell } from "@/components/ziyo/app-shell";
import { ChatView } from "@/components/ziyo/chat-view";
import { useThreads } from "@/lib/chat-store";

export const Route = createFileRoute("/c/$threadId")({
  head: () => ({
    meta: [
      { title: "Suhbat — Ziyo AI" },
      { name: "description", content: "Ziyo AI bilan suhbat." },
      { property: "og:title", content: "Suhbat — Ziyo AI" },
      { property: "og:description", content: "Ziyo AI bilan suhbat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ThreadPage,
});

function ThreadPage() {
  const { threadId } = Route.useParams();
  const hydrated = useHydrated();
  const threads = useThreads();
  const thread = threads.find((t) => t.id === threadId);
  return (
    <AppShell activeId={threadId}>
      {hydrated ? <ChatView key={threadId} threadId={threadId} thread={thread} /> : <div className="flex-1" />}
    </AppShell>
  );
}
