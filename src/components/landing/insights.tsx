import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { InView } from "./in-view";

const QUESTIONS = [
  { text: "¿Tienen estacionamiento?", repeated: true },
  { text: "How long does delivery take?" },
  { text: "¿Se puede estacionar cerca del local?", repeated: true },
  { text: "¿Abren los domingos?" },
  { text: "Vocês têm estacionamento?", repeated: true },
];

export function Insights() {
  return (
    <section className="border-y bg-card">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-[1.2fr_1fr] lg:gap-20 lg:py-28">
        <InView className="max-lg:order-last">
          <ul className="divide-y rounded-2xl border bg-background">
            {QUESTIONS.map(({ text, repeated }, index) => (
              <li
                key={text}
                className="view-pop px-5 py-4 font-medium sm:text-lg"
                style={{ "--delay": `${index * 90}ms` } as CSSProperties}
              >
                <span
                  className={cn(repeated && "marker view-marker")}
                  style={
                    { "--delay": `${900 + index * 180}ms` } as CSSProperties
                  }
                >
                  {text}
                </span>
              </li>
            ))}
          </ul>
        </InView>
        <div>
          <h2 className="font-semibold text-4xl leading-[1.05] tracking-tight sm:text-5xl">
            Si no lo sabe, lo dice. Y tú te enteras.
          </h2>
          <p className="mt-5 max-w-[52ch] text-lg text-muted-foreground">
            Cuando la respuesta no está en tus documentos, el agente lo aclara
            en lugar de adivinar un precio o una fecha.
          </p>
          <p className="mt-4 max-w-[52ch] text-lg text-muted-foreground">
            Todas las conversaciones quedan en tu panel. Si tres personas
            preguntan por el estacionamiento, ya sabes qué agregar a tus
            documentos.
          </p>
        </div>
      </div>
    </section>
  );
}
