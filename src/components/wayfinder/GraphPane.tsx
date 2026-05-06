import { useEffect, useMemo, useRef, useState } from "react";
import { useWayfinder } from "@/state/wayfinder";
import { NODES, EDGES } from "@/data/graph";
import { Loader2, Network } from "lucide-react";

interface FGNode {
  id: string;
  label: string;
  type: string;
  source: string;
}

export function GraphPane() {
  const { mode, activePath, setSelectedNodeId, setInspectorOpen } = useWayfinder();
  const [Comp, setComp] = useState<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fgRef = useRef<any>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  // Client-only dynamic import (avoids SSR)
  useEffect(() => {
    let mounted = true;
    import("react-force-graph-2d").then((m) => {
      if (mounted) setComp(() => m.default);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Resize observer
  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    const ro = new ResizeObserver(() => {
      setSize({ w: el.clientWidth, h: el.clientHeight });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const data = useMemo(() => {
    if (mode === "standard") return { nodes: [], links: [] };
    if (mode === "vector") {
      return {
        nodes: NODES.filter((n) => n.source === "PCATT").map((n) => ({ ...n })),
        links: [],
      };
    }
    return {
      nodes: NODES.map((n) => ({ ...n })),
      links: EDGES.map((e) => ({ ...e })),
    };
  }, [mode]);

  const activeSet = useMemo(() => new Set(activePath), [activePath]);

  // Pulse animation tick
  const [pulseT, setPulseT] = useState(0);
  useEffect(() => {
    if (mode !== "graph") return;
    const start = performance.now();
    let raf = 0;
    const loop = (t: number) => {
      setPulseT((t - start) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [mode, activePath]);

  // Reheat simulation when active path changes
  useEffect(() => {
    if (fgRef.current && activePath.length) {
      try {
        fgRef.current.d3ReheatSimulation?.();
        setTimeout(() => fgRef.current?.zoomToFit?.(600, 60), 300);
      } catch {}
    }
  }, [activePath, Comp]);

  const colorForType = (t: string) => {
    if (t === "skill") return "#6b7280"; // gray-500
    if (t === "course") return "#1f2937"; // gray-800
    return "#0f172a"; // slate-900
  };

  if (mode === "standard") {
    return (
      <Placeholder
        title="Black-Box Mode"
        subtitle="Standard LLM responses are not traceable. No graph available."
      />
    );
  }

  if (!Comp || size.w === 0) {
    return (
      <div ref={containerRef} className="flex h-full w-full items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-full w-full">
      <div className="pointer-events-none absolute left-4 top-3 z-10 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {mode === "vector" ? "Retrieved sources · no relations" : "Knowledge graph · NIST × PCATT"}
      </div>
      <Legend />
      <Comp
        ref={fgRef}
        width={size.w}
        height={size.h}
        graphData={data}
        backgroundColor="#fafafa"
        nodeRelSize={6}
        linkColor={(l: any) => {
          const sId = typeof l.source === "object" ? l.source.id : l.source;
          const tId = typeof l.target === "object" ? l.target.id : l.target;
          const active = activeSet.has(sId) && activeSet.has(tId);
          return active ? "#10b981" : "rgba(0,0,0,0.12)";
        }}
        linkWidth={(l: any) => {
          const sId = typeof l.source === "object" ? l.source.id : l.source;
          const tId = typeof l.target === "object" ? l.target.id : l.target;
          return activeSet.has(sId) && activeSet.has(tId) ? 2 : 1;
        }}
        linkDirectionalParticles={(l: any) => {
          const sId = typeof l.source === "object" ? l.source.id : l.source;
          const tId = typeof l.target === "object" ? l.target.id : l.target;
          return activeSet.has(sId) && activeSet.has(tId) ? 2 : 0;
        }}
        linkDirectionalParticleColor={() => "#10b981"}
        linkDirectionalParticleWidth={2}
        onNodeClick={(node: any) => {
          setSelectedNodeId(node.id);
          setInspectorOpen(true);
        }}
        nodeCanvasObject={(node: any, ctx: CanvasRenderingContext2D, scale: number) => {
          const active = activeSet.has(node.id);
          const dim = activePath.length > 0 && !active;
          const baseR = node.type === "role" ? 8 : node.type === "course" ? 7 : 5;

          // Pulse halo on active
          if (active) {
            const pulse = (Math.sin(pulseT * 2.5) + 1) / 2; // 0..1
            ctx.beginPath();
            ctx.arc(node.x, node.y, baseR + 4 + pulse * 6, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(16,185,129,${0.08 + pulse * 0.12})`;
            ctx.fill();
          }

          // Node circle
          ctx.beginPath();
          ctx.arc(node.x, node.y, baseR, 0, Math.PI * 2);
          ctx.fillStyle = active ? "#10b981" : colorForType(node.type);
          ctx.globalAlpha = dim ? 0.25 : 1;
          ctx.fill();
          ctx.lineWidth = 1.5 / scale;
          ctx.strokeStyle = active ? "#047857" : "#fafafa";
          ctx.stroke();

          // Label
          const fontSize = 11 / scale;
          ctx.font = `${active ? "600" : "400"} ${fontSize}px Inter, system-ui, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.fillStyle = dim ? "rgba(0,0,0,0.3)" : "#111827";
          ctx.fillText(node.label, node.x, node.y + baseR + 3);

          // ID below
          ctx.font = `${fontSize * 0.8}px JetBrains Mono, ui-monospace, monospace`;
          ctx.fillStyle = dim ? "rgba(0,0,0,0.25)" : active ? "#047857" : "#6b7280";
          ctx.fillText(node.id, node.x, node.y + baseR + 3 + fontSize + 2);
          ctx.globalAlpha = 1;
        }}
      />
    </div>
  );
}

function Placeholder({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div
      className="flex h-full w-full items-center justify-center"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.04) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      <div className="max-w-sm text-center">
        <Network className="mx-auto h-8 w-8 text-muted-foreground" />
        <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          Waiting for query
        </p>
        <h3 className="mt-1 text-base font-semibold text-foreground">{title}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}

function Legend() {
  const items = [
    { label: "NIST Skill", color: "#6b7280" },
    { label: "PCATT Course", color: "#1f2937" },
    { label: "Role / Outcome", color: "#0f172a" },
    { label: "Active Path", color: "#10b981" },
  ];
  return (
    <div className="absolute bottom-3 left-4 z-10 flex flex-col gap-1 rounded-sm border border-border bg-background/90 px-2 py-1.5 backdrop-blur">
      {items.map((i) => (
        <div key={i.label} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: i.color }} />
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {i.label}
          </span>
        </div>
      ))}
    </div>
  );
}
