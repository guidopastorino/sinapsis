import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { InView } from "./in-view";

const ROWS = [
  [
    { lang: "es", text: "¿Cuánto cuesta el envío?", marked: false },
    { lang: "en", text: "How much is shipping?", marked: true },
    { lang: "pt", text: "Quanto custa o frete?" },
    { lang: "it", text: "Quanto costa la spedizione?" },
  ],
  [
    { lang: "fr", text: "Combien coûte la livraison ?" },
    { lang: "ja", text: "送料はいくらですか？" },
    { lang: "de", text: "Was kostet der Versand?", marked: true },
    { lang: "es", text: "¿Hacen envíos?" },
  ],
  [
    { lang: "en", text: "Can I return it?" },
    { lang: "pt", text: "Posso devolver?", marked: true },
    { lang: "fr", text: "Puis-je le retourner ?" },
    { lang: "de", text: "Kann ich es zurückgeben?" },
  ],
];

/** Questions in several languages that slide sideways with the scroll. */
export function Languages() {
  return (
    <section
      id="idiomas"
      className="scroll-mt-16 overflow-hidden border-b bg-card py-20 lg:py-28"
    >
      <div className="mx-auto grid max-w-6xl gap-5 px-5 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-16">
        <h2 className="font-semibold text-4xl leading-[1.05] tracking-tight sm:text-5xl">
          Tus documentos en un idioma. Las respuestas, en el de cada cliente.
        </h2>
        <p className="max-w-[52ch] text-lg text-muted-foreground">
          Sube todo en español y listo. El agente reconoce en qué idioma le
          escriben y contesta en ese, incluso si el cliente cambia a mitad de la
          charla.
        </p>
      </div>
      <InView className="mt-14 space-y-3 sm:space-y-5">
        {ROWS.map((row, index) => (
          <ul
            key={row[0].text}
            className={cn(
              "drift flex w-max gap-x-10 whitespace-nowrap px-5 font-heading font-semibold text-3xl text-foreground/35 leading-tight tracking-tight sm:gap-x-16 sm:text-6xl",
              index === 1 && "drift-back",
            )}
          >
            {row.map(({ lang, text, marked }) => (
              <li key={text} lang={lang}>
                <span
                  className={cn(marked && "marker view-marker")}
                  style={{ "--delay": `${index * 350}ms` } as CSSProperties}
                >
                  {text}
                </span>
              </li>
            ))}
          </ul>
        ))}
      </InView>
    </section>
  );
}
