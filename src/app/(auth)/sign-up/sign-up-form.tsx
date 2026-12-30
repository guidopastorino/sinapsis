"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";
import { type SignUpInput, signUpSchema } from "@/lib/schemas";

export function SignUpForm() {
  const form = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });
  const { errors, isSubmitting, isSubmitSuccessful } = form.formState;
  const isBusy = isSubmitting || isSubmitSuccessful;

  const onSubmit = form.handleSubmit(async (values) => {
    const { error } = await authClient.signUp.email(values);
    if (error?.code?.startsWith("USER_ALREADY_EXISTS")) {
      form.setError("email", {
        message: "Ya hay una cuenta con este email. Inicia sesión.",
      });
      return;
    }
    if (error) {
      form.setError("root", {
        message: "No pudimos crear la cuenta. Inténtalo de nuevo.",
      });
      return;
    }
    // A full load leaves no password or previous data behind in the page.
    window.location.assign("/dashboard");
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      <h1 className="mb-6 font-semibold text-3xl tracking-tight">
        Crear cuenta
      </h1>
      <FieldGroup>
        <FormField
          label="Tu nombre"
          autoComplete="name"
          error={errors.name}
          {...form.register("name")}
        />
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
          description="Al menos 8 caracteres."
          autoComplete="new-password"
          error={errors.password}
          {...form.register("password")}
        />
        {errors.root && <FieldError>{errors.root.message}</FieldError>}
        <Button type="submit" size="lg" disabled={isBusy}>
          {isBusy && <Spinner />}
          Crear cuenta
        </Button>
      </FieldGroup>
      <p className="mt-6 text-muted-foreground text-sm">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="text-foreground underline">
          Iniciar sesión
        </Link>
      </p>
    </form>
  );
}
