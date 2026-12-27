"use client";

import type { ComponentProps } from "react";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type FormFieldProps = ComponentProps<typeof Input> & {
  id: string;
  label: string;
  description?: string;
  error?: { message?: string };
};

/** Text input with its label, help text and validation error linked to it. */
export function FormField({
  id,
  label,
  description,
  error,
  ...props
}: FormFieldProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : description ? hintId : undefined}
        {...props}
      />
      {error ? (
        <FieldError id={errorId}>{error.message}</FieldError>
      ) : (
        description && (
          <FieldDescription id={hintId}>{description}</FieldDescription>
        )
      )}
    </Field>
  );
}
