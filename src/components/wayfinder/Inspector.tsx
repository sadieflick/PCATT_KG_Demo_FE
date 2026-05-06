import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { useWayfinder } from "@/state/wayfinder";
import { NODES, EDGES } from "@/data/graph";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function Inspector() {
  const {
    inspectorOpen,
    setInspectorOpen,
    selectedNodeId,
    setSelectedNodeId,
    setActivePath,
  } = useWayfinder();

  const node = NODES.find((n) => n.id === selectedNodeId);
  const related = node
    ? EDGES.filter((e) => e.source === node.id || e.target === node.id).map((e) => ({
        edge: e,
        other: NODES.find((n) => n.id === (e.source === node.id ? e.target : e.source))!,
      }))
    : [];

  return (
    <Sheet open={inspectorOpen} onOpenChange={setInspectorOpen}>
      <SheetContent side="right" className="w-[380px] overflow-y-auto sm:max-w-[380px]">
        {node ? (
          <>
            <SheetHeader>
              <div className="flex items-center gap-2">
                <span
                  className={
                    "rounded-sm px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider " +
                    (node.type === "role"
                      ? "bg-foreground text-background"
                      : node.type === "course"
                      ? "bg-muted text-foreground"
                      : "border border-border text-muted-foreground")
                  }
                >
                  {node.type}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  source: {node.source}
                </span>
              </div>
              <SheetTitle className="text-left text-xl tracking-tight">{node.label}</SheetTitle>
              <SheetDescription className="text-left font-mono text-[11px] text-foreground">
                {node.id}
              </SheetDescription>
            </SheetHeader>

            <div className="mt-5 border-t border-border pt-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Provenance
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground">{node.text}</p>
            </div>

            {related.length > 0 && (
              <div className="mt-5 border-t border-border pt-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Related Nodes ({related.length})
                </p>
                <ul className="mt-2 space-y-1.5">
                  {related.map(({ edge, other }) => (
                    <li key={other.id}>
                      <button
                        onClick={() => setSelectedNodeId(other.id)}
                        className="group flex w-full items-center justify-between rounded-sm border border-border px-2.5 py-1.5 text-left text-sm transition hover:border-foreground"
                      >
                        <span>
                          <span className="font-medium">{other.label}</span>
                          <span className="ml-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                            {edge.kind}
                          </span>
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition group-hover:text-foreground" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 border-t border-border pt-4">
              <Button
                onClick={() => {
                  setActivePath([node.id, ...related.map((r) => r.other.id)]);
                  setInspectorOpen(false);
                }}
                className="w-full rounded-sm bg-accent-emerald text-white hover:bg-accent-emerald/90"
              >
                Trace from this node
              </Button>
            </div>
          </>
        ) : (
          <SheetHeader>
            <SheetTitle>Inspector</SheetTitle>
            <SheetDescription>Select a node or source badge to view provenance.</SheetDescription>
          </SheetHeader>
        )}
      </SheetContent>
    </Sheet>
  );
}
