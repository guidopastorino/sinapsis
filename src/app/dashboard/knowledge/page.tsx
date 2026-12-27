import type { Metadata } from "next";
import { KnowledgeView } from "./knowledge-view";

export const metadata: Metadata = { title: "Conocimiento" };

export default function KnowledgePage() {
  return <KnowledgeView />;
}
