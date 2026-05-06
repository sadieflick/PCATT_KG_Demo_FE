import { createFileRoute } from "@tanstack/react-router";
import { WayfinderProvider } from "@/state/wayfinder";
import { Header } from "@/components/wayfinder/Header";
import { ChatPane } from "@/components/wayfinder/ChatPane";
import { GraphPane } from "@/components/wayfinder/GraphPane";
import { Inspector } from "@/components/wayfinder/Inspector";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Glass Box AI · Career Wayfinder" },
      {
        name: "description",
        content:
          "Traceable AI career pathway navigator. Compare black-box LLMs, vector RAG, and GraphRAG using NIST NICE and PCATT data.",
      },
      { property: "og:title", content: "Glass Box AI · Career Wayfinder" },
      {
        property: "og:description",
        content: "From black-box answers to deterministic, source-cited pathways.",
      },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <WayfinderProvider>
      <div className="flex h-screen flex-col bg-background font-sans text-foreground antialiased">
        <Header />
        <main className="grid flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[minmax(360px,440px)_1fr]">
          <section className="border-r border-border bg-background">
            <ChatPane />
          </section>
          <section className="relative bg-[#fafafa]">
            <GraphPane />
          </section>
        </main>
        <Inspector />
      </div>
    </WayfinderProvider>
  );
}
