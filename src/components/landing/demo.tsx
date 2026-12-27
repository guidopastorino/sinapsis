"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const LINES = [
  "Envío a todo el país: $7.900.",
  "Gratis en compras desde $60.000.",
  "Los pedidos llegan en 4 a 7 días hábiles.",
  "Cambios y devoluciones hasta 30 días después de la entrega.",
  "Abrimos los sábados de 10 a 14 h.",
];

const EXAMPLES = [
  {
    language: "Español",
    lang: "es",
    question: "¿Abren los sábados?",
    line: 4,
    answer: "Sí, los sábados abrimos de 10 a 14 h.",
  },
  {
    language: "English",
    lang: "en",
    question: "How long does delivery take?",
    line: 2,
    answer: "Orders arrive within 4 to 7 business days.",
  },
  {
    language: "Português",
    lang: "pt",
    question: "Posso devolver um produto?",
    line: 3,
    answer: "Sim, você pode devolver até 30 dias após a entrega.",
  },
  {
    language: "Sin datos",
    lang: "es",
    question: "¿Tienen estacionamiento?",
    line: null,
    answer: "No tengo información suficiente sobre estacionamiento.",
  },
];

/** Shows which line of the document each answer comes from. */
export function Demo() {
  const [selected, setSelected] = useState(0);
  const example = EXAMPLES[selected];

  return (
    <figure className="overflow-hidden rounded-2xl border bg-card shadow-[0_24px_60px_-32px] shadow-primary/40">
      <div className="border-b p-5 sm:p-6">
        <p className="mb-3 text-muted-foreground text-sm">
          envios-y-cambios.pdf
        </p>
        <ul className="space-y-1.5 leading-relaxed">
          {LINES.map((line, index) => (
            <li key={line}>
              <span
                key={index === example.line ? selected : "plain"}
                className={cn(
                  index === example.line && "marker marker-animated",
                )}
              >
                {line}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="space-y-3 bg-muted/60 p-5 sm:p-6" aria-live="polite">
        <p
          lang={example.lang}
          className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2 text-primary-foreground"
        >
          {example.question}
        </p>
        <p
          lang={example.lang}
          className="w-fit max-w-[85%] rounded-2xl rounded-bl-sm border bg-card px-4 py-2"
        >
          {example.answer}
        </p>
      </div>
      <figcaption className="flex flex-wrap gap-2 border-t p-4 sm:px-6">
        <span className="sr-only">Elige una pregunta de ejemplo</span>
        {EXAMPLES.map(({ language }, index) => (
          <button
            key={language}
            type="button"
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
            className="rounded-full border px-3 py-1 text-sm outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {language}
          </button>
        ))}
      </figcaption>
    </figure>
  );
}
