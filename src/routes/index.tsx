import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { newId } from "@/lib/chat-store";
import { ZiyoLogo } from "@/components/ziyo/logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ziyo AI — savollaringizga aqlli javoblar" },
      { name: "description", content: "Ziyo AI: o‘zbek, rus, ingliz va nemis tillarida javob beruvchi AI yordamchi." },
      { property: "og:title", content: "Ziyo AI — savollaringizga aqlli javoblar" },
      { property: "og:description", content: "O‘zbek, rus, ingliz va nemis tillarida javob beruvchi AI yordamchi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  useEffect(() => {
    void navigate({ to: "/c/$threadId", params: { threadId: newId() }, replace: true });
  }, [navigate]);
  return (
    <div className="flex h-dvh items-center justify-center bg-background">
      <ZiyoLogo className="size-12 animate-pulse" />
      <span className="sr-only">Yuklanmoqda…</span>
    </div>
  );
}
