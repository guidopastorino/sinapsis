"use client";

import { CheckIcon, CopyIcon, ExternalLinkIcon, XIcon } from "lucide-react";
import { useRef, useState } from "react";
import type { LinkSafetyModalProps } from "streamdown";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ChatLabels } from "@/lib/chat-labels";

/** Shows where a link of an answer goes before opening it. */
export function LinkDialog({
  url,
  isOpen,
  onClose,
  onConfirm,
  labels,
}: LinkSafetyModalProps & { labels: ChatLabels["linkNotice"] }) {
  const [copied, setCopied] = useState(false);
  const opener = useRef<Element | null>(null);

  function close() {
    setCopied(false);
    onClose();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // The address is on screen, so it can still be copied by hand.
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent
        showCloseButton={false}
        // There is no DialogTrigger, so the focus goes back to the link by hand.
        onOpenAutoFocus={() => {
          opener.current = document.activeElement;
        }}
        onCloseAutoFocus={() => {
          if (opener.current instanceof HTMLElement) opener.current.focus();
        }}
      >
        <DialogHeader className="pr-10">
          <DialogTitle>{labels.title}</DialogTitle>
          <DialogDescription>{labels.text}</DialogDescription>
        </DialogHeader>
        <p className="max-h-32 overflow-y-auto rounded-xl bg-muted px-4 py-3 [overflow-wrap:anywhere]">
          {url}
        </p>
        <DialogFooter>
          <Button variant="outline" onClick={copy}>
            {copied ? <CheckIcon /> : <CopyIcon />}
            <span aria-live="polite">
              {copied ? labels.copied : labels.copy}
            </span>
          </Button>
          <Button
            onClick={() => {
              onConfirm();
              close();
            }}
          >
            <ExternalLinkIcon />
            {labels.open}
          </Button>
        </DialogFooter>
        <DialogClose asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            className="absolute top-4 right-4"
            aria-label={labels.close}
          >
            <XIcon />
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
