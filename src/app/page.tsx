import Link from "next/link";
import { Demo } from "@/components/landing/demo";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

const STEPS = [
  {
    title: "Sube tus documentos",
    text: "Preguntas frecuentes, precios, envíos, devoluciones. Aceptamos PDF y TXT.",
  },
  {
    title: "Configura tu agente",
    text: "Ponle nombre, elige el tono y pruébalo antes de mostrárselo a nadie.",
  },
  {
    title: "Comparte el enlace",
    text: "Pégalo en tu web, tus redes o WhatsApp. Tus clientes escriben sin registrarse.",
  },
];

const DETAILS = [
  {
    title: "Habla el idioma de cada cliente",
    text: "Tus documentos pueden estar solo en español. Si te escriben en inglés o portugués, el agente contesta en inglés o portugués.",
  },
  {
    title: "Si no lo sabe, lo dice",
    text: "Cuando la respuesta no está en tus documentos, el agente lo aclara en lugar de inventar un precio o una fecha.",
  },
  {
    title: "Lees todo lo que preguntan",
    text: "Cada conversación queda guardada en tu panel. Lo que más se repite te muestra qué documento falta.",
  },
];

export default function Home() {
  return (
    <>
      <header className="mx-auto flex w-full max-w-6xl items-center gap-2 px-5 py-4">
        <Logo className="mr-auto" />
        <ThemeToggle />
        <Button asChild variant="ghost">
          <Link href="/login">Iniciar sesión</Link>
        </Button>
        <Button asChild className="max-sm:hidden">
          <Link href="/sign-up">Crear cuenta</Link>
        </Button>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-12 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <div>
            <h1 className="font-semibold text-5xl leading-[1.02] tracking-tight sm:text-6xl">
              <span className="block">Tus clientes preguntan.</span>{" "}
              <span className="block">Tus documentos responden.</span>
            </h1>
            <p className="mt-6 max-w-[52ch] text-lg text-muted-foreground">
              Crea un agente de IA que contesta con la información de tu
              empresa, en el idioma de cada cliente. Lo compartes con un enlace.
            </p>
            <Button asChild className="mt-8 h-11 px-5 text-base">
              <Link href="/sign-up">Crear mi agente</Link>
            </Button>
          </div>
          <Demo />
        </section>

        <section className="border-y bg-card">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <h2 className="font-semibold text-3xl tracking-tight">
              De tus archivos a un chat, en tres pasos
            </h2>
            <ol className="mt-10 grid gap-10 md:grid-cols-3">
              {STEPS.map(({ title, text }, index) => (
                <li key={title}>
                  <span className="marker mx-0 inline-block px-2 font-heading font-semibold text-lg">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 font-semibold text-xl">{title}</h3>
                  <p className="mt-2 max-w-[42ch] text-muted-foreground">
                    {text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <dl className="divide-y">
            {DETAILS.map(({ title, text }) => (
              <div
                key={title}
                className="grid gap-2 py-7 md:grid-cols-[1fr_1.2fr] md:gap-10"
              >
                <dt className="font-heading font-semibold text-2xl tracking-tight">
                  {title}
                </dt>
                <dd className="max-w-[60ch] text-lg text-muted-foreground">
                  {text}
                </dd>
              </div>
            ))}
          </dl>
          <Button asChild className="mt-8 h-11 px-5 text-base">
            <Link href="/sign-up">Crear mi agente</Link>
          </Button>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto max-w-6xl px-5 py-6 text-muted-foreground text-sm">
          Knowgly
        </div>
      </footer>
    </>
  );
}
