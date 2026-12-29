"use client";

import { PauseIcon, PlayIcon } from "lucide-react";
import {
  type CSSProperties,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

const DOCUMENT = [
  {
    heading: "Envíos",
    lines: [
      "Envío a todo el país: $7.900.",
      "Gratis en compras desde $60.000.",
      "Los pedidos llegan en 4 a 7 días hábiles.",
    ],
  },
  {
    heading: "Cambios",
    lines: ["Hasta 30 días después de la entrega, sin uso."],
  },
  { heading: "Horarios", lines: ["Abrimos los sábados de 10 a 14 h."] },
];

const EXAMPLES = [
  {
    label: "Español",
    lang: "es",
    question: "¿Abren los sábados?",
    line: "Abrimos los sábados de 10 a 14 h.",
    answer: "Sí, los sábados abrimos de 10 a 14 h.",
  },
  {
    label: "English",
    lang: "en",
    question: "How long does delivery take?",
    line: "Los pedidos llegan en 4 a 7 días hábiles.",
    answer: "Orders arrive within 4 to 7 business days.",
  },
  {
    label: "Português",
    lang: "pt",
    question: "Posso trocar um produto?",
    line: "Hasta 30 días después de la entrega, sin uso.",
    answer: "Sim, até 30 dias após a entrega, se o produto não foi usado.",
  },
  {
    label: "Sin respuesta",
    lang: "es",
    question: "¿Tienen estacionamiento?",
    line: null,
    answer: "No tengo información sobre estacionamiento.",
  },
];

const CYCLE_MS = 6000;

/** Shows which line of the document each answer comes from. */
export function Demo() {
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(true);
  const line = useRef<HTMLSpanElement>(null);
  const answer = useRef<HTMLParagraphElement>(null);
  const example = EXAMPLES[selected];

  useEffect(() => {
    if (!playing) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(
      () => setSelected((selected + 1) % EXAMPLES.length),
      CYCLE_MS,
    );
    return () => clearTimeout(timer);
  }, [playing, selected]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: measure again for each example
  useLayoutEffect(() => {
    if (!line.current || !answer.current) return;
    const from = line.current.getBoundingClientRect();
    const to = answer.current.getBoundingClientRect();
    const { style } = answer.current;
    style.setProperty("--fly-x", `${from.left - to.left}px`);
    style.setProperty("--fly-y", `${from.top - to.top}px`);
    style.setProperty("--fly-w", `${from.width / to.width}`);
    style.setProperty("--fly-h", `${from.height / to.height}`);
  }, [selected]);

  return (
    <figure
      className="grid gap-y-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"
      style={{ "--cycle": `${CYCLE_MS}ms` } as CSSProperties}
    >
      <div className="paper-settle">
        <div className="paper paper-in -rotate-[1.5deg] rounded-sm px-6 pt-7 pb-8 shadow-[0_30px_60px_-20px_oklch(0.12_0.08_268/0.7)] sm:px-9 md:-mb-24 md:pt-9 md:pb-32">
          <p className="font-heading font-semibold text-2xl leading-tight tracking-tight">
            Envíos, cambios y horarios
          </p>
          <p className="mt-1 text-muted-foreground text-sm">Café Ñandú</p>
          {DOCUMENT.map(({ heading, lines }) => (
            <div key={heading} className="mt-5">
              <p className="font-semibold">{heading}</p>
              <ul className="mt-1 space-y-1 leading-relaxed">
                {lines.map((text) => {
                  const marked = text === example.line;
                  return (
                    <li key={text}>
                      <span
                        key={marked ? selected : "plain"}
                        ref={marked ? line : undefined}
                        className={cn(marked && "marker demo-line")}
                      >
                        {text}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="z-10 flex flex-col gap-5 md:-ml-12 md:py-10">
        <div
          key={selected}
          lang={example.lang}
          aria-live={playing ? "off" : "polite"}
          className="flex min-h-44 flex-col gap-4 text-lg leading-snug"
        >
          <p className="demo-question ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-(--customer) px-4 py-2.5 text-(--customer-foreground) shadow-lg">
            {example.question}
          </p>
          {example.line ? (
            <p
              ref={answer}
              className="relative w-fit max-w-[90%] text-balance px-4 py-2.5 text-marker-foreground"
            >
              <span
                aria-hidden="true"
                className="demo-answer-fill absolute inset-0 rounded-2xl rounded-bl-sm bg-marker shadow-lg"
              />
              <span className="demo-answer-text relative">
                {example.answer}
              </span>
            </p>
          ) : (
            <p className="demo-no-answer w-fit max-w-[90%] text-balance rounded-2xl rounded-bl-sm border bg-card px-4 py-2.5 shadow-lg">
              {example.answer}
            </p>
          )}
        </div>

        <figcaption className="flex flex-wrap items-center gap-2 md:pl-16">
          <span className="sr-only">Elige una pregunta de ejemplo</span>
          {EXAMPLES.map(({ label }, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={index === selected}
              onClick={() => {
                setPlaying(false);
                setSelected(index);
              }}
              className="relative overflow-hidden rounded-full border px-3 py-1.5 text-sm outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/60 aria-pressed:bg-muted"
            >
              {playing && index === selected && (
                <span
                  aria-hidden="true"
                  className="demo-progress absolute inset-0 origin-left bg-white/15"
                />
              )}
              <span className="relative">{label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPlaying(!playing)}
            aria-label={
              playing ? "Pausar los ejemplos" : "Reproducir los ejemplos"
            }
            className="grid size-8 place-items-center rounded-full outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/60 [&_svg]:size-4"
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
        </figcaption>
      </div>
    </figure>
  );
}
