"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckIcon } from "lucide-react";
import Link from "next/link";
import { AgentStatusBadge } from "@/components/dashboard/agent-status";
import { ConversationList } from "@/components/dashboard/conversation-list";
import { PageHeader } from "@/components/dashboard/page-header";
import { PublicLink } from "@/components/dashboard/public-link";
import { QueryState } from "@/components/dashboard/query-state";
import { UsageAlert } from "@/components/dashboard/usage-alert";
import { Button } from "@/components/ui/button";
import { overviewQuery } from "@/lib/queries";
import type { Overview } from "@/lib/types";

export function OverviewView() {
  const query = useQuery(overviewQuery);
  return (
    <QueryState query={query}>
      {(overview) => <OverviewContent {...overview} />}
    </QueryState>
  );
}

function OverviewContent({
  organization,
  agent,
  readyDocuments,
  conversations,
  recentConversations,
}: Overview) {
  return (
    <>
      <PageHeader title={organization.name} />
      <UsageAlert />

      <section className="grid grid-cols-1 overflow-hidden rounded-xl border bg-card max-md:divide-y md:grid-cols-[minmax(0,2fr)_1fr_1fr] md:divide-x">
        <div className="space-y-4 p-5">
          <div className="flex items-center gap-3">
            <h2 className="truncate font-semibold text-lg">{agent.name}</h2>
            <AgentStatusBadge status={agent.status} />
          </div>
          {agent.status === "published" ? (
            <PublicLink slug={organization.slug} />
          ) : (
            <p className="text-muted-foreground text-sm">
              {agent.status === "paused"
                ? "El agente está pausado: tus clientes no pueden escribirle."
                : "Publica el agente para obtener el enlace que verán tus clientes."}
            </p>
          )}
        </div>
        <Stat
          href="/dashboard/knowledge"
          value={readyDocuments}
          label={
            readyDocuments === 1
              ? "documento procesado"
              : "documentos procesados"
          }
        />
        <Stat
          href="/dashboard/conversations"
          value={conversations}
          label={conversations === 1 ? "conversación" : "conversaciones"}
        />
      </section>

      {agent.status === "draft" && (
        <SetupSteps hasDocuments={readyDocuments > 0} />
      )}

      <section className="mt-10">
        <h2 className="mb-4 font-semibold text-xl">Conversaciones recientes</h2>
        {recentConversations.length > 0 ? (
          <ConversationList items={recentConversations} />
        ) : (
          <p className="text-muted-foreground">
            Cuando un cliente escriba al agente, verás la conversación aquí.
          </p>
        )}
      </section>
    </>
  );
}

function Stat({
  href,
  value,
  label,
}: {
  href: "/dashboard/knowledge" | "/dashboard/conversations";
  value: number;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex flex-col justify-center p-5 outline-none transition-colors hover:bg-muted/60 focus-visible:bg-muted"
    >
      <span className="font-heading font-semibold text-3xl tabular-nums">
        {value}
      </span>
      <span className="text-muted-foreground text-sm">{label}</span>
    </Link>
  );
}

function SetupSteps({ hasDocuments }: { hasDocuments: boolean }) {
  return (
    <section className="mt-6 rounded-xl border bg-card p-5">
      <h2 className="font-semibold text-lg">Para publicar tu agente</h2>
      <ol className="mt-4 space-y-4">
        <Step
          number={1}
          done={hasDocuments}
          text="Sube documentos con la información de tu empresa."
          action="Subir documentos"
          href="/dashboard/knowledge"
        />
        <Step
          number={2}
          done={false}
          text="Prueba cómo responde, ajústalo y publícalo."
          action="Configurar agente"
          href="/dashboard/agent"
        />
      </ol>
    </section>
  );
}

function Step({
  number,
  done,
  text,
  action,
  href,
}: {
  number: number;
  done: boolean;
  text: string;
  action: string;
  href: "/dashboard/knowledge" | "/dashboard/agent";
}) {
  return (
    <li className="flex flex-wrap items-center gap-3">
      <span className="grid size-7 place-items-center rounded-full bg-muted font-medium text-sm">
        {done ? (
          <CheckIcon className="size-4 text-success" aria-label="Listo" />
        ) : (
          number
        )}
      </span>
      <span className="min-w-0 flex-1 basis-56">{text}</span>
      <Button asChild variant={done ? "ghost" : "outline"}>
        <Link href={href}>{action}</Link>
      </Button>
    </li>
  );
}
