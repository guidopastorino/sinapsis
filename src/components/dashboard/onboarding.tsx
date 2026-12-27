"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { FormField } from "@/components/form-field";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { type ApiRequestError, api } from "@/lib/api-client";
import { publicChatUrl } from "@/lib/public-url";
import { type OrganizationInput, organizationSchema } from "@/lib/schemas";
import { slugify } from "@/lib/slug";
import { signOut } from "./sign-out";

export function Onboarding() {
  const router = useRouter();
  const form = useForm<OrganizationInput>({
    resolver: zodResolver(organizationSchema),
    defaultValues: { name: "", slug: "" },
  });
  const { errors, isSubmitting, isSubmitSuccessful, dirtyFields } =
    form.formState;
  const slug = form.watch("slug");
  const isBusy = isSubmitting || isSubmitSuccessful;

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await api("/api/organization", { method: "POST", json: values });
      router.refresh();
    } catch (error) {
      const { status, message } = error as ApiRequestError;
      form.setError(status === 409 ? "slug" : "root", { message });
    }
  });

  return (
    <>
      <header className="flex items-center justify-between px-5 py-4">
        <Logo />
        <Button variant="ghost" onClick={signOut}>
          Cerrar sesión
        </Button>
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-5 pt-[8vh] pb-16">
        <h1 className="font-semibold text-3xl tracking-tight">
          Crea tu empresa
        </h1>
        <p className="mt-2 mb-6 text-muted-foreground">
          Tus clientes verán este nombre en el chat.
        </p>
        <form onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <FormField
              id="name"
              label="Nombre de la empresa"
              autoComplete="organization"
              error={errors.name}
              {...form.register("name", {
                // Suggest a link until the person writes their own.
                onChange: ({ target }) => {
                  if (!dirtyFields.slug) {
                    form.setValue("slug", slugify(target.value));
                  }
                },
              })}
            />
            <FormField
              id="slug"
              label="Enlace del chat"
              description={publicChatUrl(slug || "tu-empresa")}
              autoCapitalize="none"
              spellCheck={false}
              error={errors.slug}
              {...form.register("slug")}
            />
            {errors.root && <FieldError>{errors.root.message}</FieldError>}
            <Button type="submit" size="lg" disabled={isBusy}>
              {isBusy && <Spinner />}
              Crear empresa
            </Button>
          </FieldGroup>
        </form>
      </main>
    </>
  );
}
