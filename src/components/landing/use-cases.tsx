import type { CSSProperties } from "react";
import { InView } from "./in-view";

const CASES = [
  {
    name: "Tiendas online",
    documents: "Envíos, cambios, medios de pago y tabla de tallas.",
    question: "Mido 1,75. ¿Qué talla me conviene?",
    answer: "Según nuestra tabla, para 1,75 m corresponde la talla M.",
  },
  {
    name: "Restaurantes y cafés",
    documents: "Carta, alérgenos, horarios y cómo reservar.",
    question: "¿Tienen opciones sin gluten?",
    answer: "Sí: la ensalada tibia, el risotto y el brownie de almendras.",
  },
  {
    name: "Hoteles y alojamientos",
    documents: "Horarios de entrada y salida, servicios y cómo llegar.",
    question: "Can I check in at noon?",
    answer: "Check-in starts at 3 pm, but you can leave your bags from 10 am.",
    lang: "en",
  },
  {
    name: "Consultorios",
    documents: "Coberturas, horarios y preparación para cada estudio.",
    question: "¿Tengo que ir en ayunas?",
    answer: "Para el análisis de sangre, sí: 8 horas. Puedes tomar agua.",
  },
  {
    name: "Cursos y academias",
    documents: "Programas, precios, fechas e inscripción.",
    question: "¿Cuándo empieza el curso de fotografía?",
    answer: "El 9 de marzo. Son ocho clases, los lunes de 19 a 21 h.",
  },
];

export function UseCases() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 lg:py-28">
      <h2 className="max-w-[22ch] font-semibold text-4xl leading-[1.05] tracking-tight sm:text-5xl">
        Para negocios que contestan lo mismo todos los días
      </h2>
      <ul className="mt-12 divide-y border-y">
        {CASES.map(({ name, documents, question, answer, lang }) => (
          <li
            key={name}
            className="use-case grid gap-x-16 gap-y-5 py-8 md:grid-cols-[1fr_1.1fr] md:items-center"
          >
            <div>
              <h3 className="font-semibold text-2xl tracking-tight sm:text-3xl">
                <span className="use-case-name -mx-1.5 rounded px-1.5">
                  {name}
                </span>
              </h3>
              <p className="mt-2 max-w-[44ch] text-muted-foreground">
                {documents}
              </p>
            </div>
            <InView className="space-y-2 leading-snug">
              <p
                lang={lang}
                className="view-pop ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-sm bg-(--customer) px-4 py-2 text-(--customer-foreground)"
              >
                {question}
              </p>
              <p
                lang={lang}
                style={{ "--delay": "450ms" } as CSSProperties}
                className="view-pop w-fit max-w-[88%] rounded-2xl rounded-bl-sm bg-secondary px-4 py-2 text-secondary-foreground"
              >
                {answer}
              </p>
            </InView>
          </li>
        ))}
      </ul>
    </section>
  );
}
