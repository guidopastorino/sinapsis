"use client";

import { useState } from "react";

const TONES = [
  {
    label: "Cercano",
    answer:
      "¡Claro! Puedes cambiarlo hasta 30 días después de recibirlo. Solo fíjate que esté sin uso.",
  },
  {
    label: "Profesional",
    answer:
      "Aceptamos cambios dentro de los 30 días posteriores a la entrega, siempre que el producto no haya sido usado.",
  },
  { label: "Conciso", answer: "Sí, hasta 30 días después y sin uso." },
];

/** Same question and same facts, answered in each tone an agent can have. */
export function TonePreview() {
  const [selected, setSelected] = useState(0);

  return (
    <div>
      <div className="flex flex-wrap gap-1 rounded-xl bg-muted p-1">
        {TONES.map(({ label }, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
            className="flex-1 rounded-lg px-3 py-1.5 font-medium text-muted-foreground text-sm outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm"
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-5 min-h-44 space-y-3 sm:min-h-36">
        <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-(--customer) px-4 py-2 text-(--customer-foreground)">
          ¿Puedo cambiar un producto?
        </p>
        <p
          key={selected}
          aria-live="polite"
          className="tone-answer w-fit max-w-[85%] rounded-2xl rounded-bl-sm border bg-background px-4 py-2"
        >
          {TONES[selected].answer}
        </p>
      </div>
    </div>
  );
}
