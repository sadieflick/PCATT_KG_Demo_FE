export type NodeType = "skill" | "course" | "role";

export interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  source: "NIST" | "PCATT" | "OUTCOME";
  text: string;
}

export interface GraphEdge {
  source: string;
  target: string;
  kind: "teaches" | "qualifies" | "prereq";
}

export const NODES: GraphNode[] = [
  // NIST skills
  {
    id: "NIST-K-0001",
    label: "Networking Fundamentals",
    type: "skill",
    source: "NIST",
    text: "Knowledge of computer networking concepts and protocols, and network security methodologies (NIST NICE K0001).",
  },
  {
    id: "NIST-K-0034",
    label: "Network Topologies",
    type: "skill",
    source: "NIST",
    text: "Knowledge of network services and protocols interactions that provide network communications (NIST NICE K0034).",
  },
  {
    id: "NIST-S-0036",
    label: "Configure Routers/Switches",
    type: "skill",
    source: "NIST",
    text: "Skill in configuring and validating network workstations and peripherals using router and switch CLIs (NIST NICE S0036).",
  },
  {
    id: "NIST-S-0084",
    label: "WLAN Security",
    type: "skill",
    source: "NIST",
    text: "Skill in configuring and securing wireless LANs against common LAN security threats (NIST NICE S0084).",
  },
  {
    id: "NIST-T-0125",
    label: "Troubleshoot LANs",
    type: "skill",
    source: "NIST",
    text: "Task: Diagnose and resolve issues affecting connectivity, performance, and security across small-to-medium business LANs.",
  },
  // PCATT courses
  {
    id: "PCATT-Com-2157",
    label: "CCNA1: Intro to Networks",
    type: "course",
    source: "PCATT",
    text: "Introduction to Networks (CCNAv7). Covers architecture, structure, functions and components of the Internet and other networks. Builds basic LAN configuration and IPv4/IPv6 addressing.",
  },
  {
    id: "PCATT-Com-2158",
    label: "CCNA2: Switching, Routing, Wireless",
    type: "course",
    source: "PCATT",
    text: "Focuses on switching technologies and router operations supporting SMB networks, including WLAN and security concepts. Configure & troubleshoot VLANs, inter-VLAN routing, STP, EtherChannel, and basic WLAN security.",
  },
  {
    id: "PCATT-Com-2159",
    label: "CCNA3: Enterprise Networking",
    type: "course",
    source: "PCATT",
    text: "Enterprise networking, security, and automation. Prepares the learner for the CCNA Certification exam after completing all three courses in the series.",
  },
  // Roles
  {
    id: "ROLE-NETTECH",
    label: "Network Technician",
    type: "role",
    source: "OUTCOME",
    text: "Entry-level role configuring, monitoring, and troubleshooting LAN/WAN infrastructure. Median wage in HI: ~$62k. Typical employer: managed service providers, K-12, healthcare networks.",
  },
  {
    id: "ROLE-CCNA",
    label: "CCNA-Certified Engineer",
    type: "role",
    source: "OUTCOME",
    text: "Cisco Certified Network Associate. Validates skills required to install, operate and troubleshoot enterprise networks. Pathway to NetSec / CyberOps tracks.",
  },
];

export const EDGES: GraphEdge[] = [
  { source: "NIST-K-0001", target: "PCATT-Com-2157", kind: "teaches" },
  { source: "NIST-K-0034", target: "PCATT-Com-2157", kind: "teaches" },
  { source: "NIST-K-0034", target: "PCATT-Com-2158", kind: "teaches" },
  { source: "NIST-S-0036", target: "PCATT-Com-2158", kind: "teaches" },
  { source: "NIST-S-0084", target: "PCATT-Com-2158", kind: "teaches" },
  { source: "NIST-T-0125", target: "PCATT-Com-2159", kind: "teaches" },
  { source: "PCATT-Com-2157", target: "PCATT-Com-2158", kind: "prereq" },
  { source: "PCATT-Com-2158", target: "PCATT-Com-2159", kind: "prereq" },
  { source: "PCATT-Com-2158", target: "ROLE-NETTECH", kind: "qualifies" },
  { source: "PCATT-Com-2159", target: "ROLE-CCNA", kind: "qualifies" },
  { source: "ROLE-NETTECH", target: "ROLE-CCNA", kind: "prereq" },
];

export type Mode = "standard" | "vector" | "graph";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  mode: Mode;
  content: string;
  citations?: string[]; // node ids
  activePath?: string[]; // node ids highlighted on click
}

export const SEED_CONVERSATION: ChatMessage[] = [
  {
    id: "m1",
    role: "user",
    mode: "graph",
    content:
      "I just graduated high school in Honolulu and I'm interested in IT. What's a realistic path to a Cisco CCNA networking role?",
  },
  {
    id: "m2-standard",
    role: "assistant",
    mode: "standard",
    content:
      "Sure! You should probably learn networking, take some Cisco courses, and then get the CCNA certification. There are lots of online resources you can use to study, and a degree in computer science can also help. Good luck on your journey!",
  },
  {
    id: "m2-vector",
    role: "assistant",
    mode: "vector",
    content:
      "To pursue a CCNA networking role, the typical path involves three Cisco-aligned courses covering switching, routing, wireless and enterprise networking, followed by the CCNA exam [1][2][3].",
    citations: ["PCATT-Com-2157", "PCATT-Com-2158", "PCATT-Com-2159"],
  },
  {
    id: "m2-graph",
    role: "assistant",
    mode: "graph",
    content:
      "Here's a **traceable pathway** grounded in the NIST NICE framework and PCATT's course catalog:\n\n1. **Build foundations** — Networking fundamentals & topologies.\n2. **Take CCNA1 → CCNA2 → CCNA3** in sequence at PCATT.\n3. **Land an entry role** as a Network Technician while sitting the CCNA exam.\n\nClick any badge below to inspect the source.",
    citations: [
      "NIST-K-0001",
      "NIST-K-0034",
      "PCATT-Com-2157",
      "PCATT-Com-2158",
      "PCATT-Com-2159",
      "ROLE-NETTECH",
      "ROLE-CCNA",
    ],
    activePath: [
      "NIST-K-0001",
      "NIST-K-0034",
      "PCATT-Com-2157",
      "PCATT-Com-2158",
      "PCATT-Com-2159",
      "ROLE-NETTECH",
      "ROLE-CCNA",
    ],
  },
];

export const MOCK_REPLIES: Record<Mode, (q: string) => ChatMessage> = {
  standard: (q) => ({
    id: crypto.randomUUID(),
    role: "assistant",
    mode: "standard",
    content:
      "That's a great question. There are many possible paths — I'd suggest researching online courses and certifications that align with your interests.",
  }),
  vector: (q) => ({
    id: crypto.randomUUID(),
    role: "assistant",
    mode: "vector",
    content:
      "Based on retrieved documents, the most relevant resources are CCNA1 and CCNA2 at PCATT, which cover networking fundamentals and switching/routing [1][2].",
    citations: ["PCATT-Com-2157", "PCATT-Com-2158"],
  }),
  graph: (q) => ({
    id: crypto.randomUUID(),
    role: "assistant",
    mode: "graph",
    content:
      "**Traced answer:** following the prerequisite chain from foundational skills through PCATT's CCNA series points to a **Network Technician** role within ~9 months.",
    citations: ["NIST-S-0036", "PCATT-Com-2158", "ROLE-NETTECH"],
    activePath: ["NIST-S-0036", "PCATT-Com-2158", "ROLE-NETTECH"],
  }),
};
