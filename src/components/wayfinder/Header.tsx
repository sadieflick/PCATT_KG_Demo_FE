import { useWayfinder } from "@/state/wayfinder";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Mode } from "@/data/graph";
import { Boxes } from "lucide-react";

export function Header() {
  const { mode, setMode } = useWayfinder();
  return (
    <header className="flex items-center justify-between border-b border-border bg-background px-6 py-4">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-foreground text-background">
          <Boxes className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            Glass Box AI
          </h1>
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Career Wayfinder · v0.1
          </p>
        </div>
      </div>

      <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
        <TabsList className="bg-muted">
          <TabsTrigger value="standard" className="font-mono text-xs">
            Standard LLM
          </TabsTrigger>
          <TabsTrigger value="vector" className="font-mono text-xs">
            Vector RAG
          </TabsTrigger>
          <TabsTrigger value="graph" className="font-mono text-xs">
            GraphRAG (Traceable)
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground md:flex">
        <span className="h-2 w-2 rounded-full bg-accent-emerald" />
        Mock dataset · NIST NICE + PCATT
      </div>
    </header>
  );
}
