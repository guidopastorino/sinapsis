import { CheckIcon, CopyIcon, FileTextIcon } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { InView } from "./in-view";
import { TonePreview } from "./tone-preview";

const FILES = ["Preguntas frecuentes.pdf", "Envíos y cambios.pdf", "Carta.txt"];

function delay(ms: number) {
  return { "--delay": `${ms}ms` } as CSSProperties;
}

export function HowItWorks() {
  return (
    <section
      id="como-funciona"
      className="mx-auto grid max-w-6xl scroll-mt-16 gap-12 px-5 py-20 lg:grid-cols-[1fr_1.35fr] lg:gap-20 lg:py-28"
    >
      <div className="lg:sticky lg:top-32 lg:self-start">
        <h2 className="font-semibold text-4xl leading-[1.05] tracking-tight sm:text-5xl">
          De tus archivos a un chat, en tres pasos
        </h2>
        <p className="mt-5 max-w-[42ch] text-lg text-muted-foreground">
          No hay que programar ni escribir respuestas una por una. Si ya tienes
          la información en un documento, tienes casi todo hecho.
        </p>
      </div>

      <ol className="space-y-16 lg:space-y-24">
        <Step
          number={1}
          title="Sube tus documentos"
          text="Preguntas frecuentes, precios, envíos, políticas. Aceptamos PDF y TXT de hasta 4 MB cada uno."
        >
          <ul className="space-y-3">
            {FILES.map((file, index) => (
              <li
                key={file}
                style={delay(index * 160)}
                className="view-pop flex items-center gap-3 rounded-xl border bg-background px-4 py-3"
              >
                <FileTextIcon
                  aria-hidden="true"
                  className="size-5 shrink-0 text-muted-foreground"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{file}</span>
                  <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-muted">
                    <span
                      style={delay(350 + index * 260)}
                      className="view-bar block h-full rounded-full bg-primary dark:bg-sidebar-primary"
                    />
                  </span>
                </span>
                <span
                  style={delay(1200 + index * 260)}
                  className="view-check grid size-6 shrink-0 place-items-center rounded-full bg-marker text-marker-foreground"
                >
                  <CheckIcon aria-label="Listo" className="size-4" />
                </span>
              </li>
            ))}
          </ul>
        </Step>

        <Step
          number={2}
          title="Dale tu voz y pruébalo"
          text="Ponle nombre, elige el tono y agrega instrucciones. Los datos son los mismos; cambia la forma de decirlos."
        >
          <TonePreview />
        </Step>

        <Step
          number={3}
          title="Comparte el enlace"
          text="Pégalo en tu web, en tus redes o en tu respuesta automática de WhatsApp. Tus clientes escriben sin crear una cuenta."
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl border bg-background p-2 pl-4">
              <span className="min-w-0 flex-1 truncate">
                /chat/<span className="font-semibold">cafe-nandu</span>
              </span>
              <span className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 font-medium text-primary-foreground text-sm">
                <CopyIcon aria-hidden="true" className="size-4" /> Copiar
              </span>
            </div>
            <p
              style={delay(500)}
              className="view-pop ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2 text-primary-foreground"
            >
              Hola, ¿tienen café descafeinado?
            </p>
            <p
              style={delay(1200)}
              className="view-pop w-fit max-w-[85%] rounded-2xl rounded-bl-sm border bg-background px-4 py-2"
            >
              Sí, en bolsas de 250 g a $16.500.
            </p>
          </div>
        </Step>
      </ol>
    </section>
  );
}

function Step({
  number,
  title,
  text,
  children,
}: {
  number: number;
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <li className="group relative sm:pl-14">
      {/* The stroke that goes down to the next step. */}
      <span
        aria-hidden="true"
        className="absolute top-10 -bottom-16 left-[0.9rem] w-1 rounded-full bg-border group-last:hidden max-sm:hidden lg:-bottom-24"
      >
        <span className="step-stroke block size-full rounded-full bg-marker" />
      </span>
      <h3 className="flex items-center gap-3 font-semibold text-2xl tracking-tight">
        <span className="grid size-8 shrink-0 place-items-center rounded-md bg-marker text-marker-foreground text-xl sm:absolute sm:left-0">
          {number}
        </span>
        {title}
      </h3>
      <p className="mt-3 max-w-[56ch] text-muted-foreground">{text}</p>
      <InView className="mt-6 rounded-2xl border bg-card p-5 sm:p-7">
        {children}
      </InView>
    </li>
  );
}
