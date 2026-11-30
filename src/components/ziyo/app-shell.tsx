import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, MessageSquare, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { deleteThread, newId, useThreads } from "@/lib/chat-store";
import { ZiyoLogo } from "./logo";

function ThreadList({ activeId, onNavigate }: { activeId: string; onNavigate?: () => void }) {
  const threads = useThreads();
  const navigate = useNavigate();
  return (
    <nav aria-label="Suhbatlar tarixi" className="flex min-h-0 flex-1 flex-col gap-3">
      <Button
        onClick={() => {
          onNavigate?.();
          void navigate({ to: "/c/$threadId", params: { threadId: newId() } });
        }}
        className="w-full justify-start"
      >
        <Plus className="size-4" aria-hidden="true" /> Yangi suhbat
      </Button>
      <p className="px-2 pt-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Shu qurilmadagi tarix</p>
      <ul className="-mx-1 min-h-0 flex-1 space-y-1 overflow-y-auto px-1">
        {threads.length === 0 && <li className="px-2 text-sm text-muted-foreground">Hali suhbatlar yo‘q.</li>}
        {threads.map((t) => (
          <li
            key={t.id}
            className={`group grid grid-cols-[minmax(0,1fr)_auto] items-center rounded-lg ${t.id === activeId ? "bg-sidebar-accent" : "hover:bg-sidebar-accent/60"}`}
          >
            <Link
              to="/c/$threadId"
              params={{ threadId: t.id }}
              onClick={onNavigate}
              aria-current={t.id === activeId ? "page" : undefined}
              className="flex min-w-0 items-center gap-2 px-2 py-2 text-sm text-sidebar-foreground"
            >
              <MessageSquare className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="truncate">{t.title}</span>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-muted-foreground hover:text-destructive"
              aria-label={`“${t.title}” suhbatini o‘chirish`}
              onClick={() => {
                if (!window.confirm("Bu suhbat o‘chirilsinmi?")) return;
                deleteThread(t.id);
                if (t.id === activeId) {
                  onNavigate?.();
                  void navigate({ to: "/c/$threadId", params: { threadId: newId() }, replace: true });
                }
              }}
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function AppShell({ activeId, children }: { activeId: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex h-dvh bg-background text-foreground">
      <aside className="hidden w-72 shrink-0 flex-col gap-4 border-r bg-sidebar p-4 md:flex">
        <div className="flex items-center gap-2 px-1">
          <ZiyoLogo className="size-8" />
          <span className="font-display text-xl">Ziyo AI</span>
        </div>
        <ThreadList activeId={activeId} />
      </aside>
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 border-b px-3 py-2 md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Menyuni ochish">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex w-80 flex-col bg-sidebar p-4">
              <SheetHeader className="p-0">
                <SheetTitle className="flex items-center gap-2 font-display text-xl">
                  <ZiyoLogo className="size-7" /> Ziyo AI
                </SheetTitle>
                <SheetDescription className="sr-only">Suhbatlar ro‘yxati</SheetDescription>
              </SheetHeader>
              <ThreadList activeId={activeId} onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <ZiyoLogo className="size-7" />
          <span className="font-display text-lg">Ziyo AI</span>
        </header>
        {children}
      </main>
    </div>
  );
}
