"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";
import { type LoginInput, loginSchema } from "@/lib/schemas";

export function LoginForm() {
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const { errors, isSubmitting, isSubmitSuccessful } = form.formState;
  const isBusy = isSubmitting || isSubmitSuccessful;

  const onSubmit = form.handleSubmit(async (values) => {
    const { error } = await authClient.signIn.email(values);
    if (error) {
      form.setError("root", {
        message:
          error.status === 401
            ? "El email o la contraseña no coinciden."
            : error.status === 429
              ? "Demasiados intentos. Espera un momento e inténtalo de nuevo."
              : "No pudimos iniciar sesión. Inténtalo de nuevo.",
      });
      return;
    }
    // A full load leaves no password or previous data behind in the page.
    window.location.assign("/dashboard");
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      <h1 className="mb-6 font-semibold text-3xl tracking-tight">
        Iniciar sesión
      </h1>
      <FieldGroup>
        <FormField
          type="email"
          label="Email"
          autoComplete="email"
          error={errors.email}
          {...form.register("email")}
        />
        <FormField
          type="password"
          label="Contraseña"
          autoComplete="current-password"
          error={errors.password}
          {...form.register("password")}
        />
        {errors.root && <FieldError>{errors.root.message}</FieldError>}
        <Button type="submit" size="lg" disabled={isBusy}>
          {isBusy && <Spinner />}
          Iniciar sesión
        </Button>
      </FieldGroup>
      <p className="mt-6 text-muted-foreground text-sm">
        ¿Aún no tienes cuenta?{" "}
        <Link href="/sign-up" className="text-foreground underline">
          Crear cuenta
        </Link>
      </p>
    </form>
  );
}
