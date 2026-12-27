import type { Metadata } from "next";
import { AgentView } from "./agent-view";

export const metadata: Metadata = { title: "Agente" };

export default function AgentPage() {
  return <AgentView />;
}
