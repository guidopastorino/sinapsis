"use client";

import { CopyIcon, ExternalLinkIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { publicChatUrl } from "@/lib/public-url";

export function PublicLink({ slug }: { slug: string }) {
  const url = publicChatUrl(slug);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Enlace copiado");
    } catch {
      toast.error("No pudimos copiar el enlace. Selecciónalo y cópialo.");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <code className="min-w-0 flex-1 basis-60 truncate rounded-lg border bg-muted px-3 py-1.5 font-sans text-sm">
        {url}
      </code>
      <Button variant="outline" onClick={copy}>
        <CopyIcon /> Copiar enlace
      </Button>
      <Button asChild variant="ghost" size="icon">
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          aria-label="Abrir el chat en otra pestaña"
        >
          <ExternalLinkIcon />
        </a>
      </Button>
    </div>
  );
}
