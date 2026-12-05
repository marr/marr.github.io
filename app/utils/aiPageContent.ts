export interface AgentStackItem {
  title: string;
  url: string;
  description: string;
  icon?: string;
  image?: string;
  /** Second asset for dark mode, when invert would distort a wordmark. */
  imageDark?: string;
  imageInvert?: boolean;
}

export const agentStackIntro =
  "Orca runs the agents side by side, each in its own worktree. Pi is the harness, sessions, and skills. Grok Build is the editor and agent loop (Cursor, under the new name). pi-cursor-sdk runs that loop inside Pi; the servers it talks to sit with it under MCP.";

export const agentStackItems: AgentStackItem[] = [
  {
    title: "Orca",
    url: "https://orca.dev",
    description:
      "Desktop IDE for agents you already run—each task in its own worktree, terminal, and browser.",
    image: "/orca-mark.svg",
    imageInvert: true,
  },
  {
    title: "Pi",
    url: "https://github.com/badlogic/pi-mono",
    description:
      "Coding agent harness—CLI, extensions, skills, and a unified LLM API from the pi-mono toolkit.",
    image: "/pi-logo.svg",
    imageInvert: true,
  },
  {
    title: "Grok Build",
    url: "https://grok.com/product/build",
    description:
      "Desktop app and agent loop. Cursor, renamed. Review, refactors, and pair-programming still live here.",
    image: "/grok-mark.svg",
    imageInvert: true,
  },
];

export const agentPluginItems: AgentStackItem[] = [
  {
    title: "pi-pocket",
    url: "https://github.com/TannerMidd/pi-pocket",
    description:
      "Pi on your phone and in the browser. The session stays on your machine.",
    image: "/pi-logo.svg",
    imageInvert: true,
  },
  {
    title: "compound",
    url: "https://github.com/EveryInc/compound-engineering-plugin",
    description:
      "Skills for the loop: brainstorm, plan, build, review, then write down what you learned.",
    image: "/every-logo.svg",
    imageDark: "/every-logo-white.svg",
  },
];

export const agentMcpItems: AgentStackItem[] = [
  {
    title: "pi-cursor-sdk",
    url: "https://github.com/fitchmultz/pi-cursor-sdk",
    description:
      "Runs the Grok Build agent loop inside Pi—model controls, fast and plan modes, images, and the tools below.",
    image: "/pi-logo.svg",
    imageInvert: true,
  },
  {
    title: "Exa",
    url: "https://exa.ai",
    description: "Web search when the answer is not in the repo.",
    image: "/exa-mark.svg",
    imageInvert: true,
  },
  {
    title: "Flux",
    url: "https://fluxcd.io",
    description: "Read-only Flux operator access to the homelab.",
    icon: "i-simple-icons-flux",
  },
  {
    title: "Nuxt",
    url: "https://nuxt.com/mcp",
    description: "Framework docs, modules, and release notes.",
    icon: "i-simple-icons-nuxt",
  },
  {
    title: "Helix",
    url: "https://docs.helix-db.com",
    description: "HelixDB docs while working on the graph.",
    image: "/helix-mark.svg",
    imageInvert: true,
  },
];

export interface AgentStackGroup {
  title: string;
  icon: string;
  items: AgentStackItem[];
}

export const agentStackGroups: AgentStackGroup[] = [
  {
    title: "Plugins",
    icon: "i-lucide-puzzle",
    items: agentPluginItems,
  },
  {
    title: "MCP",
    icon: "i-simple-icons-modelcontextprotocol",
    items: agentMcpItems,
  },
];