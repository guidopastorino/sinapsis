"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FileUpIcon } from "lucide-react";
import { type DragEvent, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { api } from "@/lib/api-client";
import { MAX_DOCUMENTS } from "@/lib/plans";
import { documentsQuery } from "@/lib/queries";
import { MAX_FILE_SIZE } from "@/lib/upload";
import { cn } from "@/lib/utils";

function uploadFile(file: File): Promise<unknown> {
  if (!/\.(pdf|txt)$/i.test(file.name)) {
    return Promise.reject(new Error("Solo se aceptan archivos PDF o TXT."));
  }
  if (file.size > MAX_FILE_SIZE) {
    return Promise.reject(new Error("El archivo supera el máximo de 4 MB."));
  }
  const body = new FormData();
  body.set("file", file);
  return api("/api/documents", { method: "POST", body });
}

export function UploadArea() {
  const queryClient = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const upload = useMutation({
    mutationFn: async (files: File[]) => {
      // One request per file keeps each one under the server's size limit.
      for (const file of files) {
        try {
          await uploadFile(file);
        } catch (error) {
          toast.error(`${file.name}: ${(error as Error).message}`);
        }
        await queryClient.invalidateQueries({
          queryKey: documentsQuery.queryKey,
        });
      }
    },
  });

  function start(files: FileList | null) {
    if (files?.length && !upload.isPending) upload.mutate(Array.from(files));
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setIsDragging(false);
    start(event.dataTransfer.files);
  }

  return (
    <section
      aria-label="Subir documentos"
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={onDrop}
      className={cn(
        "flex flex-col items-center gap-3 rounded-xl border-2 border-dashed bg-card px-5 py-10 text-center transition-colors",
        isDragging && "border-primary bg-accent",
      )}
    >
      <FileUpIcon className="size-7 text-muted-foreground" />
      <p>
        Arrastra tus archivos aquí
        <span className="block text-muted-foreground text-sm">
          PDF o TXT, hasta 4 MB cada uno y {MAX_DOCUMENTS} en total
        </span>
      </p>
      <Button
        disabled={upload.isPending}
        onClick={() => input.current?.click()}
      >
        {upload.isPending && <Spinner />}
        {upload.isPending ? "Subiendo…" : "Elegir archivos"}
      </Button>
      <input
        ref={input}
        type="file"
        accept=".pdf,.txt"
        multiple
        hidden
        aria-label="Archivos"
        onChange={(event) => {
          start(event.target.files);
          // Allow choosing the same file again after an error.
          event.target.value = "";
        }}
      />
    </section>
  );
}
