import { PlusIcon } from "lucide-react";

const QUESTIONS = [
  {
    question: "¿Qué archivos puedo subir?",
    answer:
      "PDF y TXT, de hasta 4 MB cada uno. El PDF tiene que tener texto seleccionable: si es un escaneo o una foto, el agente no puede leerlo.",
  },
  {
    question: "¿Cuánto tarda en estar listo?",
    answer:
      "Un documento corto se procesa en segundos; uno largo puede tardar varios minutos. En tu panel ves cuándo queda listo, y puedes probar el agente antes de publicarlo.",
  },
  {
    question: "¿En qué idiomas responde?",
    answer:
      "En el idioma en que escribe cada cliente, aunque tus documentos estén en otro. Lo probamos en español, inglés, portugués, francés, italiano, alemán y japonés.",
  },
  {
    question: "¿Puede inventar una respuesta?",
    answer:
      "Está configurado para usar solo tus documentos y avisar cuando algo no figura en ellos. Aun así, es una IA y puede equivocarse. Por eso el chat lo advierte y tú puedes revisar cada conversación.",
  },
  {
    question: "¿Mis clientes tienen que registrarse?",
    answer:
      "No. Abren el enlace y escriben, desde el teléfono o la computadora. Si vuelven desde el mismo navegador, encuentran su conversación.",
  },
  {
    question: "¿Cómo lo pongo en mi web o en WhatsApp?",
    answer:
      "Con el enlace de tu chat: puedes ponerlo en un botón de tu web, en tu perfil de redes o en un mensaje automático. Por ahora no hay una ventana para insertar en la página ni una conexión directa con WhatsApp.",
  },
  {
    question: "¿Puede tomar pedidos o reservas?",
    answer:
      "No, solo informa. Si en tus documentos explicas cómo comprar o reservar, el agente se lo cuenta al cliente.",
  },
  {
    question: "¿Qué hago si cambia un precio o un horario?",
    answer:
      "Sube el documento actualizado y elimina el anterior. El agente deja de usar el viejo en ese momento.",
  },
  {
    question: "¿Otras empresas pueden ver mis documentos?",
    answer:
      "No. Los documentos y las conversaciones de cada empresa están separados. Ten en cuenta que el agente usa tus documentos para responder al público, así que no subas información confidencial.",
  },
  {
    question: "¿Qué pasa si se terminan las respuestas del mes?",
    answer:
      "El chat avisa que no puede responder hasta que el plan se renueva. En tu panel ves cuántas te quedan y te avisamos cuando están por terminarse. No hay cargos extra.",
  },
  {
    question: "¿Puedo pausar el agente?",
    answer:
      "Sí, cuando quieras. El enlace muestra que el chat no está disponible, y tus documentos y conversaciones se conservan.",
  },
];

export function Faq() {
  return (
    <section
      id="preguntas"
      className="mx-auto grid max-w-6xl scroll-mt-32 gap-10 px-5 pb-20 lg:grid-cols-[1fr_1.35fr] lg:gap-20 lg:pb-28"
    >
      <h2 className="font-semibold text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:sticky lg:top-32 lg:self-start">
        Preguntas frecuentes
      </h2>
      <div className="faq divide-y border-y">
        {QUESTIONS.map(({ question, answer }, index) => (
          <details key={question} name="faq" open={index === 0}>
            <summary className="flex cursor-pointer list-none items-center gap-4 rounded-sm py-5 font-heading font-semibold text-xl tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
              <span className="flex-1">{question}</span>
              <PlusIcon
                aria-hidden="true"
                className="size-5 shrink-0 text-muted-foreground transition-transform duration-300 in-open:rotate-45"
              />
            </summary>
            <p className="max-w-[62ch] pr-9 pb-6 text-muted-foreground leading-relaxed">
              {answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
