import { useState, useMemo, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";

import { Button } from "@/components/ui/button";
import { useWayfinder } from "@/state/wayfinder";
import { MOCK_REPLIES, NODES, type ChatMessage } from "@/data/graph";
import { Send, User, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

function Badge({ id, onClick }: { id: string; onClick: (id: string) => void }) {
  return (
    <button
      onClick={() => onClick(id)}
      className="inline-flex items-center rounded-sm border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground transition hover:border-accent-emerald hover:bg-accent-emerald/10 hover:text-accent-emerald"
    >
      {id}
    </button>
  );
}

function MessageBubble({ m }: { m: ChatMessage }) {
  const { setSelectedNodeId, setInspectorOpen, setActivePath, mode } = useWayfinder();

  const handleBadge = (id: string) => {
    setSelectedNodeId(id);
    setInspectorOpen(true);
  };

  const handleBubbleClick = () => {
    if (m.mode === "graph" && m.activePath?.length && mode === "graph") {
      setActivePath(m.activePath);
    }
  };

  const isUser = m.role === "user";
  const showCitations = !isUser && m.citations && (m.mode === "vector" || m.mode === "graph");
  const isClickable = !isUser && m.mode === "graph" && m.activePath?.length && mode === "graph";

  return (
    <div className={cn("flex gap-3", isUser && "flex-row-reverse")}>
      <div
        className={cn(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-border",
          isUser ? "bg-foreground text-background" : "bg-background text-foreground"
        )}
      >
        {isUser ? <User className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
      </div>
      <div
        onClick={handleBubbleClick}
        className={cn(
          "max-w-[85%] rounded-sm border px-3.5 py-2.5 text-sm leading-relaxed",
          isUser
            ? "border-foreground bg-foreground text-background"
            : "border-border bg-card text-card-foreground",
          isClickable && "cursor-pointer hover:border-accent-emerald"
        )}
      >
        <div className="prose prose-sm max-w-none prose-p:my-1 prose-ol:my-1 prose-ul:my-1 prose-li:my-0">
          <ReactMarkdown>{m.content}</ReactMarkdown>
        </div>
        {showCitations && (
          <div className="mt-2 flex flex-wrap gap-1.5 border-t border-border pt-2">
            {m.citations!.map((id) => (
              <Badge key={id} id={id} onClick={handleBadge} />
            ))}
          </div>
        )}
        {!isUser && (
          <div className="mt-1.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            mode: {m.mode}
            {isClickable && " · click to trace"}
          </div>
        )}
      </div>
    </div>
  );
}

export function ChatPane() {
  const { mode, messages, addMessage, setActivePath } = useWayfinder();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Filter messages: show user messages + assistant messages matching current mode.
  const visible = useMemo(
    () => messages.filter((m) => m.role === "user" || m.mode === mode),
    [messages, mode]
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [visible.length]);

  const send = () => {
    const text = input.trim();
    if (!text) return;
    addMessage({ id: crypto.randomUUID(), role: "user", mode, content: text });
    setInput("");
    setTimeout(() => {
      const reply = MOCK_REPLIES[mode](text);
      addMessage(reply);
      if (reply.activePath) setActivePath(reply.activePath);
    }, 400);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          Conversation
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {visible.length} msgs
        </span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="space-y-4 p-4">
          {visible.map((m) => (
            <MessageBubble key={m.id} m={m} />
          ))}
        </div>
      </div>

      <div className="border-t border-border bg-muted/30 p-3">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Ask about a career pathway…"
            className="flex-1 rounded-sm border border-border bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-foreground"
          />
          <Button
            onClick={send}
            size="sm"
            className="rounded-sm bg-foreground text-background hover:bg-foreground/90"
          >
            <Send className="h-3.5 w-3.5" />
          </Button>
        </div>
        <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {NODES.length} nodes loaded · responses are mocked
        </p>
      </div>
    </div>
  );
}
