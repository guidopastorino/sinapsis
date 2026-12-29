import { CheckIcon, FileTextIcon } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { InView } from "./in-view";

function delay(ms: number) {
  return { "--delay": `${ms}ms` } as CSSProperties;
}

/** The same question before and after the company adds the missing fact. */
export function Insights() {
  return (
    <section className="border-y bg-card">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-[1.2fr_1fr] lg:gap-20 lg:py-28">
        <InView className="max-lg:order-last">
          <ol className="overflow-hidden rounded-2xl border bg-background">
            <Scene
              title="Lunes"
              text="Preguntan algo que no está en tus documentos"
            >
              <Question at={200}>¿Tienen estacionamiento?</Question>
              <p
                style={delay(900)}
                className="view-pop w-fit max-w-[85%] rounded-2xl rounded-bl-sm border border-input border-dashed px-4 py-2.5"
              >
                No tengo información sobre estacionamiento.
              </p>
            </Scene>

            <Scene title="Ese día" text="Lo ves en tu panel y subes el dato">
              <div
                style={delay(1900)}
                className="view-pop paper flex items-center gap-3 rounded-md px-4 py-3 shadow-md"
              >
                <FileTextIcon
                  aria-hidden="true"
                  className="size-5 shrink-0 text-muted-foreground"
                />
                <p className="min-w-0 flex-1 text-base">
                  <span className="block text-muted-foreground text-sm">
                    Cómo llegar.txt
                  </span>
                  <span className="marker view-marker" style={delay(2500)}>
                    Estacionamiento gratis para clientes.
                  </span>
                </p>
                <span
                  style={delay(2900)}
                  className="view-check grid size-6 shrink-0 place-items-center rounded-full bg-marker text-marker-foreground"
                >
                  <CheckIcon aria-label="Listo" className="size-4" />
                </span>
              </div>
            </Scene>

            <Scene title="Martes" text="Otro cliente pregunta lo mismo">
              <Question at={3400}>Hola, ¿dónde puedo estacionar?</Question>
              <p
                style={delay(4100)}
                className="view-pop w-fit max-w-[85%] rounded-2xl rounded-bl-sm bg-marker px-4 py-2.5 text-marker-foreground"
              >
                En nuestro estacionamiento. Es gratis para clientes.
              </p>
            </Scene>
          </ol>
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
            Todas las conversaciones quedan en tu panel. Lees qué preguntaron,
            subes el dato que faltaba y el próximo cliente ya recibe la
            respuesta.
          </p>
        </div>
      </div>
    </section>
  );
}

function Scene({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <li className="border-b px-5 py-5 last:border-b-0 sm:px-6">
      <p className="text-muted-foreground text-sm">
        <span className="font-semibold text-foreground">{title}.</span> {text}
      </p>
      <div className="mt-4 space-y-3 leading-snug sm:text-lg">{children}</div>
    </li>
  );
}

function Question({ at, children }: { at: number; children: string }) {
  return (
    <p
      style={delay(at)}
      className="view-pop ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-(--customer) px-4 py-2.5 text-(--customer-foreground)"
    >
      {children}
    </p>
  );
}
