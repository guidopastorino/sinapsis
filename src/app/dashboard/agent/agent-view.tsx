"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueries, useQueryClient } from "@tanstack/react-query";
import { useId } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Chat } from "@/components/chat/chat";
import { AgentStatusBadge } from "@/components/dashboard/agent-status";
import { PageHeader } from "@/components/dashboard/page-header";
import { PublicLink } from "@/components/dashboard/public-link";
import { QueryState } from "@/components/dashboard/query-state";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api-client";
import { chatLabels } from "@/lib/chat-labels";
import { AGENT_LANGUAGE_CODES, AGENT_LANGUAGES } from "@/lib/languages";
import { agentQuery, overviewQuery, workspaceQuery } from "@/lib/queries";
import {
  AGENT_TONES,
  type AgentPatch,
  type AgentSettings,
  type AgentStatus,
  type AgentTone,
  agentSettingsSchema,
} from "@/lib/schemas";
import type { AgentInfo, WorkspaceInfo } from "@/lib/types";

const TONE_LABELS: Record<AgentTone, string> = {
  friendly: "Cercano",
  professional: "Profesional",
  concise: "Directo y breve",
};

function useUpdateAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (patch: AgentPatch) =>
      api<AgentInfo>("/api/agent", { method: "PATCH", json: patch }),
    onSuccess: (agent) => {
      queryClient.setQueryData(agentQuery.queryKey, agent);
      queryClient.invalidateQueries({ queryKey: overviewQuery.queryKey });
    },
    onError: (error) => toast.error(error.message),
  });
}

export function AgentView() {
  const [agent, workspace] = useQueries({
    queries: [agentQuery, workspaceQuery],
  });

  return (
    <>
      <PageHeader
        title="Agente"
        description="Define cómo se presenta y responde, y pruébalo antes de publicarlo."
      />
      <QueryState query={workspace}>
        {(workspaceData) => (
          <QueryState query={agent}>
            {(agentData) => (
              <AgentContent agent={agentData} workspace={workspaceData} />
            )}
          </QueryState>
        )}
      </QueryState>
    </>
  );
}

function AgentContent({
  agent,
  workspace,
}: {
  agent: AgentInfo;
  workspace: WorkspaceInfo;
}) {
  return (
    <div className="space-y-6">
      <Publication status={agent.status} slug={workspace.slug} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <SettingsForm agent={agent} />
        <section
          aria-label="Prueba del agente"
          className="flex h-[36rem] flex-col overflow-hidden rounded-xl border bg-background lg:sticky lg:top-8"
        >
          <p className="border-b bg-muted px-4 py-2 text-muted-foreground text-sm">
            Prueba. Usa los cambios guardados y no aparece en conversaciones.
          </p>
          <Chat
            endpoint="/api/agent/preview"
            agentName={agent.name}
            organizationName={workspace.name}
            welcomeMessage={agent.welcomeMessage}
            labels={PREVIEW_LABELS}
          />
        </section>
      </div>
    </div>
  );
}

const PREVIEW_LABELS = {
  ...chatLabels("es"),
  noResponses:
    "No quedan respuestas en tu plan este mes. Mira tu consumo en Plan.",
};

const PUBLICATION: Record<
  AgentStatus,
  { text: string; action: string; next: AgentStatus; done: string }
> = {
  draft: {
    text: "Tus clientes todavía no pueden escribirle.",
    action: "Publicar",
    next: "published",
    done: "Agente publicado",
  },
  published: {
    text: "Cualquiera que tenga el enlace puede escribirle.",
    action: "Pausar",
    next: "paused",
    done: "Agente pausado",
  },
  paused: {
    text: "El enlace muestra que el chat no está disponible.",
    action: "Volver a publicar",
    next: "published",
    done: "Agente publicado",
  },
};

function Publication({ status, slug }: { status: AgentStatus; slug: string }) {
  const update = useUpdateAgent();
  const { text, action, next, done } = PUBLICATION[status];

  return (
    <section className="space-y-4 rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-center gap-3">
        <AgentStatusBadge status={status} />
        <p className="min-w-0 flex-1 basis-60 text-sm">{text}</p>
        <Button
          variant={next === "published" ? "default" : "outline"}
          disabled={update.isPending}
          onClick={() =>
            update.mutate(
              { status: next },
              { onSuccess: () => toast.success(done) },
            )
          }
        >
          {update.isPending && <Spinner />}
          {action}
        </Button>
      </div>
      {status === "published" && <PublicLink slug={slug} />}
    </section>
  );
}

function SettingsForm({ agent }: { agent: AgentInfo }) {
  const id = useId();
  const update = useUpdateAgent();
  const { status: _status, ...settings } = agent;
  const form = useForm<AgentSettings>({
    resolver: zodResolver(agentSettingsSchema),
    defaultValues: settings,
  });
  const { errors, isDirty } = form.formState;

  const onSubmit = form.handleSubmit((values) =>
    update.mutate(values, {
      onSuccess: ({ status: _saved, ...saved }) => {
        form.reset(saved);
        toast.success("Cambios guardados");
      },
    }),
  );

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-xl border bg-card p-5"
    >
      <FieldGroup>
        <FormField
          label="Nombre del agente"
          error={errors.name}
          {...form.register("name")}
        />
        <Field data-invalid={Boolean(errors.welcomeMessage)}>
          <FieldLabel htmlFor={`${id}-welcomeMessage`}>
            Mensaje de bienvenida
          </FieldLabel>
          <Textarea
            id={`${id}-welcomeMessage`}
            rows={3}
            aria-invalid={Boolean(errors.welcomeMessage)}
            {...form.register("welcomeMessage")}
          />
          <FieldError errors={[errors.welcomeMessage]} />
        </Field>
        <Controller
          control={form.control}
          name="language"
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor={`${id}-language`}>
                Idioma principal
              </FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id={`${id}-language`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AGENT_LANGUAGE_CODES.map((code) => (
                    <SelectItem key={code} value={code}>
                      {AGENT_LANGUAGES[code].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldDescription>
                El idioma de tus documentos. El agente siempre responde en el
                idioma en que le escribe cada cliente.
              </FieldDescription>
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="tone"
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor={`${id}-tone`}>Tono</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id={`${id}-tone`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AGENT_TONES.map((tone) => (
                    <SelectItem key={tone} value={tone}>
                      {TONE_LABELS[tone]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          )}
        />
        <Field data-invalid={Boolean(errors.instructions)}>
          <FieldLabel htmlFor={`${id}-instructions`}>Instrucciones</FieldLabel>
          <Textarea
            id={`${id}-instructions`}
            rows={6}
            placeholder="Por ejemplo: trata de usted a los clientes. Si preguntan por un producto, menciona también su precio."
            aria-invalid={Boolean(errors.instructions)}
            {...form.register("instructions")}
          />
          {errors.instructions ? (
            <FieldError errors={[errors.instructions]} />
          ) : (
            <FieldDescription>
              Indican cómo comportarse. Los datos de la empresa van en
              Conocimiento.
            </FieldDescription>
          )}
        </Field>
        <Button type="submit" disabled={!isDirty || update.isPending}>
          {update.isPending && <Spinner />}
          Guardar cambios
        </Button>
      </FieldGroup>
    </form>
  );
}
