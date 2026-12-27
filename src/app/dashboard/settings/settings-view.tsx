"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { PublicLink } from "@/components/dashboard/public-link";
import { QueryState } from "@/components/dashboard/query-state";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { ApiRequestError, api } from "@/lib/api-client";
import { overviewQuery, workspaceQuery } from "@/lib/queries";
import { type OrganizationInput, organizationSchema } from "@/lib/schemas";
import type { WorkspaceInfo } from "@/lib/types";

export function SettingsView() {
  const query = useQuery(workspaceQuery);
  return (
    <>
      <PageHeader title="Empresa" />
      <QueryState query={query}>
        {(workspace) => (
          <div className="max-w-2xl space-y-6">
            <section className="space-y-3 rounded-xl border bg-card p-5">
              <h2 className="font-semibold text-lg">Enlace del chat</h2>
              <PublicLink slug={workspace.slug} />
              <p className="text-muted-foreground text-sm">
                Funciona mientras el agente está publicado.
              </p>
            </section>
            <OrganizationForm workspace={workspace} />
          </div>
        )}
      </QueryState>
    </>
  );
}

function OrganizationForm({ workspace }: { workspace: WorkspaceInfo }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isOwner = workspace.role === "owner";
  const form = useForm<OrganizationInput>({
    resolver: zodResolver(organizationSchema),
    defaultValues: { name: workspace.name, slug: workspace.slug },
  });
  const { errors, isDirty, dirtyFields } = form.formState;

  const update = useMutation({
    mutationFn: (values: OrganizationInput) =>
      api<WorkspaceInfo>("/api/organization", {
        method: "PATCH",
        json: values,
      }),
    onSuccess: (saved) => {
      queryClient.setQueryData(workspaceQuery.queryKey, saved);
      queryClient.invalidateQueries({ queryKey: overviewQuery.queryKey });
      form.reset({ name: saved.name, slug: saved.slug });
      // The sidebar shows the company name from the server.
      router.refresh();
      toast.success("Cambios guardados");
    },
    onError: (error) => {
      if (error instanceof ApiRequestError && error.status === 409) {
        form.setError("slug", { message: error.message });
      } else {
        toast.error(error.message);
      }
    },
  });

  return (
    <form
      onSubmit={form.handleSubmit((values) => update.mutate(values))}
      noValidate
      className="rounded-xl border bg-card p-5"
    >
      <h2 className="mb-5 font-semibold text-lg">Datos de la empresa</h2>
      <FieldGroup>
        <FormField
          id="name"
          label="Nombre de la empresa"
          autoComplete="organization"
          disabled={!isOwner}
          error={errors.name}
          {...form.register("name")}
        />
        <FormField
          id="slug"
          label="Identificador del enlace"
          description={
            dirtyFields.slug
              ? "Al guardar, el enlace anterior deja de funcionar. Actualízalo donde lo hayas compartido."
              : "Es la última parte del enlace de tu chat."
          }
          autoCapitalize="none"
          spellCheck={false}
          disabled={!isOwner}
          error={errors.slug}
          {...form.register("slug")}
        />
        {isOwner ? (
          <Button type="submit" disabled={!isDirty || update.isPending}>
            {update.isPending && <Spinner />}
            Guardar cambios
          </Button>
        ) : (
          <p className="text-muted-foreground text-sm">
            Solo el propietario puede cambiar estos datos.
          </p>
        )}
      </FieldGroup>
    </form>
  );
}
