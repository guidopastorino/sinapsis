"use client";

import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryState } from "@/components/dashboard/query-state";
import { documentsQuery } from "@/lib/queries";
import { DocumentTable } from "./document-table";
import { UploadArea } from "./upload-area";

export function KnowledgeView() {
  const query = useQuery(documentsQuery);

  return (
    <>
      <PageHeader
        title="Conocimiento"
        description="El agente responde solo con lo que dicen estos documentos."
      />
      <UploadArea />
      <div className="mt-8">
        <QueryState query={query}>
          {(documents) =>
            documents.length > 0 ? (
              <DocumentTable documents={documents} />
            ) : (
              <p className="text-muted-foreground">
                Todavía no hay documentos. Empieza por las preguntas que más te
                hacen: precios, envíos, devoluciones y horarios.
              </p>
            )
          }
        </QueryState>
      </div>
    </>
  );
}
