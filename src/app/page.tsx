import Link from "next/link";
import type { CSSProperties } from "react";
import { AroundTheClock } from "@/components/landing/around-the-clock";
import { Calculator } from "@/components/landing/calculator";
import { Demo } from "@/components/landing/demo";
import { Faq } from "@/components/landing/faq";
import { HowItWorks } from "@/components/landing/how-it-works";
import { InView } from "@/components/landing/in-view";
import { Insights } from "@/components/landing/insights";
import { Languages } from "@/components/landing/languages";
import { Pricing } from "@/components/landing/pricing";
import { Sweep } from "@/components/landing/sweep";
import { UseCases } from "@/components/landing/use-cases";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { PLANS } from "@/lib/plans";
import "@/components/landing/landing.css";

const SECTIONS = [
  { href: "#idiomas", label: "Idiomas" },
  { href: "#como-funciona", label: "Cómo funciona" },
  { href: "#precio", label: "Precio" },
  { href: "#preguntas", label: "Preguntas" },
];

const LAST_QUESTIONS: { text: string; lang?: string }[] = [
  { text: "Hola, ¿tienen stock?" },
  { text: "Are you open today?", lang: "en" },
  { text: "¿Cuánto sale el envío?" },
];

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-2 px-5 py-3">
          <Logo className="mr-auto" />
          <nav aria-label="Secciones" className="mr-4 flex gap-1 max-md:hidden">
            {SECTIONS.map(({ href, label }) => (
              <Button key={href} asChild variant="ghost">
                <a href={href}>{label}</a>
              </Button>
            ))}
          </nav>
          <ThemeToggle />
          <Button asChild>
            <Link href="/login">Probar ahora</Link>
          </Button>
        </div>
      </header>

      <main className="landing flex-1">
        <section className="overflow-hidden border-b">
          <div className="mx-auto max-w-6xl px-5 pt-10 pb-14 md:pb-0 lg:pt-14">
            <h1 className="font-semibold text-[clamp(2.5rem,7vw,5.1rem)] leading-[0.98] tracking-[-0.035em]">
              <span className="rise">
                <span>Tus clientes preguntan.</span>
              </span>{" "}
              <span className="rise">
                <span style={{ "--i": 1 } as CSSProperties}>
                  Tus documentos <Sweep onLoad>responden.</Sweep>
                </span>
              </span>
            </h1>
            <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.3fr)] lg:gap-14">
              <div>
                <p className="max-w-[44ch] text-lg text-muted-foreground">
                  Sube tus precios, envíos y horarios. Sinapsis los convierte en
                  un agente de IA que contesta a tus clientes a cualquier hora y
                  en su idioma.
                </p>
                <Button asChild className="mt-7 h-12 px-6 text-base">
                  <Link href="/sign-up">Crear mi agente</Link>
                </Button>
                <FreeNote />
              </div>
              <Demo />
            </div>
          </div>
        </section>

        <Languages />
        <AroundTheClock />
        <HowItWorks />
        <Insights />
        <UseCases />
        <Calculator />
        <Pricing />
        <Faq />

        <section className="border-t">
          <InView className="mx-auto max-w-6xl px-5 py-24 lg:py-32">
            <ul className="mb-10 flex flex-wrap items-end gap-3 text-lg">
              {LAST_QUESTIONS.map(({ text, lang }, index) => (
                <li
                  key={text}
                  lang={lang}
                  style={{ "--delay": `${index * 220}ms` } as CSSProperties}
                  className="view-pop rounded-2xl rounded-bl-sm bg-primary px-4 py-2.5 text-primary-foreground leading-snug"
                >
                  {text}
                </li>
              ))}
            </ul>
            <h2 className="font-semibold text-[clamp(2.4rem,6.4vw,4.75rem)] leading-[1] tracking-[-0.035em]">
              Tu próximo cliente ya tiene una pregunta.{" "}
              <Sweep>Ten la respuesta.</Sweep>
            </h2>
            <Button asChild className="mt-10 h-12 px-6 text-base">
              <Link href="/sign-up">Crear mi agente</Link>
            </Button>
            <FreeNote />
          </InView>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-8 text-muted-foreground text-sm">
          <Logo className="mr-auto text-foreground" />
          {SECTIONS.map(({ href, label }) => (
            <a key={href} href={href} className="hover:text-foreground">
              {label}
            </a>
          ))}
          <Link href="/login" className="hover:text-foreground">
            Iniciar sesión
          </Link>
        </div>
      </footer>
    </>
  );
}

function FreeNote() {
  return (
    <p className="mt-4 text-balance text-muted-foreground">
      Gratis hasta {PLANS.free.responses} respuestas por mes, sin tarjeta.
    </p>
  );
}
