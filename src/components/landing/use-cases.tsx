const CASES = [
  {
    name: "Tiendas online",
    documents: "Envíos, cambios, medios de pago y tabla de tallas.",
    question: "¿Hacen envíos al interior?",
  },
  {
    name: "Restaurantes y cafés",
    documents: "Carta, alérgenos, horarios y cómo reservar.",
    question: "¿Tienen opciones sin gluten?",
  },
  {
    name: "Hoteles y alojamientos",
    documents: "Horarios de entrada y salida, servicios y cómo llegar.",
    question: "What time is check-in?",
    lang: "en",
  },
  {
    name: "Consultorios",
    documents: "Coberturas, horarios y preparación para cada estudio.",
    question: "¿Atienden los sábados?",
  },
  {
    name: "Cursos y academias",
    documents: "Programas, precios, fechas e inscripción.",
    question: "¿Cuándo empiezan las clases?",
  },
];

export function UseCases() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 lg:py-28">
      <h2 className="max-w-[22ch] font-semibold text-4xl leading-[1.05] tracking-tight sm:text-5xl">
        Para negocios que contestan lo mismo todos los días
      </h2>
      <ul className="mt-12 divide-y border-y">
        {CASES.map(({ name, documents, question, lang }) => (
          <li
            key={name}
            className="use-case grid gap-x-10 gap-y-2 py-6 md:grid-cols-[1.2fr_1.3fr_1fr] md:items-baseline"
          >
            <h3 className="font-semibold text-2xl tracking-tight sm:text-3xl">
              <span className="use-case-name -mx-1.5 rounded px-1.5">
                {name}
              </span>
            </h3>
            <p className="max-w-[44ch] text-muted-foreground">{documents}</p>
            <p
              lang={lang}
              className="w-fit rounded-2xl rounded-br-sm bg-secondary px-4 py-2 text-secondary-foreground md:justify-self-end"
            >
              {question}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
