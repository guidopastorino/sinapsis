"use client";

import { type ComponentProps, useId } from "react";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type FormFieldProps = Omit<ComponentProps<typeof Input>, "id"> & {
  label: string;
  description?: string;
  error?: { message?: string };
};

/** Text input with its label, help text and validation error linked to it. */
export function FormField({
  label,
  description,
  error,
  ...props
}: FormFieldProps) {
  // Next.js keeps recent pages hidden in the document, so fixed ids would repeat.
  const id = useId();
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
