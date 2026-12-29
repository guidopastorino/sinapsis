"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { InView } from "./in-view";

const DAY = 24 * 60;

/** `minutes` count from the first midnight, so the last one is the next day. */
const EXCHANGES = [
  {
    minutes: 9 * 60 + 12,
    moment: "Estás abriendo el local",
    question: "¿Hacen envíos a Córdoba?",
    answer: "Sí, enviamos a todo el país por $7.900.",
  },
  {
    minutes: 13 * 60 + 40,
    moment: "Hay fila en la caja",
    question: "Compré un molinillo y no lo usé. ¿Lo puedo cambiar?",
    answer: "Sí, tienes hasta 30 días después de la entrega.",
  },
  {
    minutes: 20 * 60 + 5,
    moment: "Ya cerraste",
    lang: "en",
    question: "Is shipping free if I spend $70.000?",
    answer: "Yes, shipping is free on orders from $60.000.",
  },
  {
    minutes: 23 * 60 + 48,
    moment: "Estás por dormirte",
    question: "¿Mañana sábado abren?",
    answer: "Sí, los sábados abrimos de 10 a 14 h.",
  },
  {
    minutes: DAY + 3 * 60 + 20,
    moment: "Duermes",
    lang: "pt",
    question: "Em quanto tempo chega o pedido?",
    answer: "Os pedidos chegam em 4 a 7 dias úteis.",
  },
];

function formatClock(minutes: number) {
  const hours = Math.floor(minutes / 60) % 24;
  return [hours, Math.floor(minutes % 60)]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

/** Noon is at the top of the dial and midnight at the bottom. */
function toTurn(minutes: number) {
  return minutes / DAY - 0.5;
}

/** The time at the reading line, between the messages above and below it. */
function timeAt(line: number, centers: number[], snap: boolean) {
  const next = centers.findIndex((center) => center > line);
  if (next === 0) return EXCHANGES[0].minutes;
  if (next === -1) return EXCHANGES[EXCHANGES.length - 1].minutes;
  const from = EXCHANGES[next - 1].minutes;
  if (snap) return from;
  const progress =
    (line - centers[next - 1]) / (centers[next] - centers[next - 1]);
  return from + (EXCHANGES[next].minutes - from) * progress;
}

/** A day of questions. The clock and the sky follow the scroll position. */
export function AroundTheClock() {
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const clock = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const snap = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;

    function update() {
      frame = 0;
      if (!section.current || !list.current || !clock.current) return;
      const centers = Array.from(list.current.children, (item) => {
        const { top, height } = item.getBoundingClientRect();
        return top + height / 2;
      });
      const minutes = timeAt(innerHeight * 0.6, centers, snap);
      const night = Math.min(Math.max((minutes / 60 - 17.5) / 3, 0), 1);
      section.current.style.setProperty("--turn", `${toTurn(minutes)}turn`);
      section.current.style.setProperty("--night", String(night));
      clock.current.textContent = formatClock(minutes);
    }
    function schedule() {
      frame ||= requestAnimationFrame(update);
    }

    update();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <section
      ref={section}
      className="ink nightfall"
      style={
        { "--turn": `${toTurn(EXCHANGES[0].minutes)}turn` } as CSSProperties
      }
    >
      <div className="mx-auto max-w-6xl px-5 py-20 lg:grid lg:grid-cols-[1fr_1.1fr] lg:gap-20 lg:py-28">
        <div className="max-lg:contents lg:sticky lg:top-24 lg:self-start">
          <h2 className="font-semibold text-4xl leading-[1.05] tracking-tight sm:text-5xl">
            Tú cierras. <br />
            Las preguntas siguen llegando.
          </h2>
          <p className="mt-5 max-w-[46ch] text-lg text-muted-foreground">
            El agente contesta al momento, sea la hora que sea. Por la mañana
            encuentras las conversaciones en tu panel.
          </p>

          <div
            aria-hidden="true"
            className="z-10 flex items-center gap-4 bg-(--background) max-lg:sticky max-lg:top-14 max-lg:mt-8 max-lg:py-3 lg:relative lg:mt-12 lg:size-64 lg:justify-center lg:bg-transparent"
          >
            <div className="relative size-14 shrink-0 lg:absolute lg:inset-0 lg:size-full">
              <svg viewBox="0 0 200 200" className="size-full overflow-visible">
                <title>Reloj de 24 horas</title>
                <g fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M8 100a92 92 0 0 1 184 0" opacity="0.55" />
                  <path
                    d="M192 100a92 92 0 0 1-184 0"
                    opacity="0.55"
                    strokeDasharray="1 7"
                    strokeLinecap="round"
                  />
                </g>
                {EXCHANGES.map(({ minutes }) => (
                  <circle
                    key={minutes}
                    cx="100"
                    cy="8"
                    r="4"
                    transform={`rotate(${toTurn(minutes) * 360} 100 100)`}
                    className="fill-marker max-lg:hidden"
                  />
                ))}
              </svg>
              <span className="orbit">
                <span className="orbit-star" />
              </span>
            </div>
            <span
              ref={clock}
              className="font-heading font-semibold text-5xl tabular-nums leading-none tracking-tight lg:text-6xl"
            >
              {formatClock(EXCHANGES[0].minutes)}
            </span>
          </div>
        </div>

        <ol
          ref={list}
          className="space-y-20 max-lg:mt-10 lg:space-y-[24vh] lg:pt-[14vh] lg:pb-[10vh]"
        >
          {EXCHANGES.map(({ minutes, moment, lang, question, answer }) => (
            <li key={minutes}>
              <p className="flex items-baseline gap-3 text-muted-foreground">
                <time className="font-heading font-semibold text-foreground text-xl tabular-nums">
                  {formatClock(minutes)}
                </time>
                {moment}
              </p>
              <InView className="mt-4 space-y-3 text-lg leading-snug">
                <p
                  lang={lang}
                  className="view-pop ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-(--customer) px-4 py-2.5 text-(--customer-foreground)"
                >
                  {question}
                </p>
                <p
                  lang={lang}
                  style={{ "--delay": "550ms" } as CSSProperties}
                  className="view-pop w-fit max-w-[85%] rounded-2xl rounded-bl-sm bg-marker px-4 py-2.5 text-marker-foreground"
                >
                  {answer}
                </p>
              </InView>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
