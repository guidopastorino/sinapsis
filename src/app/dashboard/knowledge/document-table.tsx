"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RotateCwIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/lib/api-client";
import { formatDateTime, formatFileSize } from "@/lib/format";
import { documentsQuery, overviewQuery } from "@/lib/queries";
import type { DocumentItem, DocumentStatus } from "@/lib/types";

const STATUS_LABELS: Record<DocumentStatus, string> = {
  pending: "Pendiente",
  processing: "Procesando",
  ready: "Listo",
  error: "Error",
};

function useDocumentAction(method: "DELETE" | "POST", suffix = "") {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api(`/api/documents/${id}${suffix}`, { method }),
    onError: (error) => toast.error(error.message),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: overviewQuery.queryKey });
      return queryClient.invalidateQueries({
        queryKey: documentsQuery.queryKey,
      });
    },
  });
}

export function DocumentTable({ documents }: { documents: DocumentItem[] }) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Nombre</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="max-sm:hidden">Tamaño</TableHead>
            <TableHead className="max-md:hidden">Subido</TableHead>
            <TableHead className="pr-4">
              <span className="sr-only">Acciones</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((document) => (
            <DocumentRow key={document.id} document={document} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function DocumentRow({ document }: { document: DocumentItem }) {
  const { id, name, size, status, error, createdAt } = document;
  const retry = useDocumentAction("POST", "/retry");
  const isWorking = status === "pending" || status === "processing";

  return (
    <TableRow>
      <TableCell className="w-full max-w-0 pl-4">
        <span className="block truncate font-medium" title={name}>
          {name}
        </span>
        {status === "error" && error && (
          <span className="block whitespace-normal text-destructive text-sm">
            {error}
          </span>
        )}
      </TableCell>
      <TableCell>
        <Badge variant={status === "error" ? "destructive" : "secondary"}>
          {isWorking && <Spinner />}
          {STATUS_LABELS[status]}
        </Badge>
      </TableCell>
      <TableCell className="text-muted-foreground tabular-nums max-sm:hidden">
        {formatFileSize(size)}
      </TableCell>
      <TableCell className="text-muted-foreground max-md:hidden">
        <time dateTime={createdAt}>{formatDateTime(createdAt)}</time>
      </TableCell>
      <TableCell className="pr-4">
        <div className="flex justify-end gap-1">
          {status === "error" && (
            <Button
              variant="ghost"
              size="icon"
              disabled={retry.isPending}
              onClick={() => retry.mutate(id)}
              aria-label={`Reintentar ${name}`}
            >
              <RotateCwIcon />
            </Button>
          )}
          <DeleteButton id={id} name={name} />
        </div>
      </TableCell>
    </TableRow>
  );
}

function DeleteButton({ id, name }: { id: string; name: string }) {
  const remove = useDocumentAction("DELETE");

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          disabled={remove.isPending}
          aria-label={`Eliminar ${name}`}
        >
          <Trash2Icon />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar este documento?</AlertDialogTitle>
          <AlertDialogDescription className="[overflow-wrap:anywhere]">
            El agente dejará de usar la información de “{name}”. No se puede
            deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => remove.mutate(id)}
          >
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
