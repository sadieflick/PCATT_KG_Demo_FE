import { createContext, useContext, useState, type ReactNode } from "react";
import { SEED_CONVERSATION, type ChatMessage, type Mode } from "@/data/graph";

interface Ctx {
  mode: Mode;
  setMode: (m: Mode) => void;
  messages: ChatMessage[];
  addMessage: (m: ChatMessage) => void;
  activePath: string[];
  setActivePath: (ids: string[]) => void;
  selectedNodeId: string | null;
  setSelectedNodeId: (id: string | null) => void;
  inspectorOpen: boolean;
  setInspectorOpen: (o: boolean) => void;
}

const WayfinderCtx = createContext<Ctx | null>(null);

export function WayfinderProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("graph");
  const [messages, setMessages] = useState<ChatMessage[]>(SEED_CONVERSATION);
  const [activePath, setActivePath] = useState<string[]>(
    SEED_CONVERSATION.find((m) => m.mode === "graph" && m.activePath)?.activePath ?? []
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);

  return (
    <WayfinderCtx.Provider
      value={{
        mode,
        setMode,
        messages,
        addMessage: (m) => setMessages((prev) => [...prev, m]),
        activePath,
        setActivePath,
        selectedNodeId,
        setSelectedNodeId,
        inspectorOpen,
        setInspectorOpen,
      }}
    >
      {children}
    </WayfinderCtx.Provider>
  );
}

export function useWayfinder() {
  const ctx = useContext(WayfinderCtx);
  if (!ctx) throw new Error("useWayfinder must be inside WayfinderProvider");
  return ctx;
}
