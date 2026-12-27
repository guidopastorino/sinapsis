"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ConversationList } from "@/components/dashboard/conversation-list";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryState } from "@/components/dashboard/query-state";
import { Button } from "@/components/ui/button";
import { conversationsQuery } from "@/lib/queries";

export function ConversationsView() {
  const [page, setPage] = useState(1);
  const query = useQuery(conversationsQuery(page));

  return (
    <>
      <PageHeader
        title="Conversaciones"
        description="Lo que tus clientes le preguntan al agente, de lo más reciente a lo más antiguo."
      />
      <QueryState query={query}>
        {({ items, total, pageCount }) =>
          total === 0 ? (
            <p className="text-muted-foreground">
              Todavía no hay conversaciones. Publica el agente y comparte su
              enlace para recibir las primeras.
            </p>
          ) : (
            <>
              <ConversationList items={items} />
              {pageCount > 1 && (
                <nav
                  aria-label="Páginas"
                  className="mt-4 flex items-center justify-between gap-3"
                >
                  <Button
                    variant="outline"
                    disabled={page <= 1 || query.isPlaceholderData}
                    onClick={() => setPage(page - 1)}
                  >
                    Anterior
                  </Button>
                  <span className="text-muted-foreground text-sm tabular-nums">
                    Página {page} de {pageCount}
                  </span>
                  <Button
                    variant="outline"
                    disabled={page >= pageCount || query.isPlaceholderData}
                    onClick={() => setPage(page + 1)}
                  >
                    Siguiente
                  </Button>
                </nav>
              )}
            </>
          )
        }
      </QueryState>
    </>
  );
}
