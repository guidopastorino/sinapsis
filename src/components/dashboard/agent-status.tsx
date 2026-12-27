import { Badge } from "@/components/ui/badge";
import type { AgentStatus } from "@/lib/schemas";

const STATUS = {
  draft: { label: "Borrador", variant: "outline", dot: "bg-muted-foreground" },
  published: { label: "Publicado", variant: "secondary", dot: "bg-success" },
  paused: { label: "Pausado", variant: "secondary", dot: "bg-destructive" },
} as const;

export function AgentStatusBadge({ status }: { status: AgentStatus }) {
  const { label, variant, dot } = STATUS[status];
  return (
    <Badge variant={variant}>
      <span className={`size-1.5 rounded-full ${dot}`} />
      {label}
    </Badge>
  );
}
