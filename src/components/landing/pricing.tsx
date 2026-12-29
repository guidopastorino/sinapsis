import { CheckIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { formatPesos } from "@/lib/format";
import { PLANS, PRO_FEATURES } from "@/lib/plans";

export function Pricing() {
  return (
    <section
      id="precio"
      className="mx-auto grid max-w-6xl scroll-mt-16 gap-10 px-5 py-20 lg:grid-cols-[1fr_1.35fr] lg:gap-20 lg:py-28"
    >
      <div>
        <h2 className="font-semibold text-4xl leading-[1.05] tracking-tight sm:text-5xl">
          Un solo plan, en pesos
        </h2>
        <p className="mt-5 max-w-[42ch] text-lg text-muted-foreground">
          Crea tu cuenta y pruébalo con {PLANS.free.responses} respuestas por
          mes, sin tarjeta. Cuando quieras atender a todos tus clientes, pasa a
          Pro.
        </p>
      </div>
      <div className="rounded-2xl border bg-card p-6 sm:p-8">
        <h3 className="font-semibold text-2xl tracking-tight">
          {PLANS.pro.name}
        </h3>
        <p className="mt-3">
          <span className="font-heading font-semibold text-5xl tracking-tight">
            {formatPesos(PLANS.pro.price)}
          </span>{" "}
          <span className="text-muted-foreground">por mes</span>
        </p>
        <ul className="mt-6 space-y-3">
          {PRO_FEATURES.map((feature) => (
            <li key={feature} className="flex gap-3">
              <CheckIcon
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-success"
              />
              {feature}
            </li>
          ))}
        </ul>
        <Button asChild className="mt-8 h-12 px-6 text-base">
          <Link href="/sign-up">Crear mi agente</Link>
        </Button>
        <p className="mt-4 text-muted-foreground text-sm">
          Se paga con Mercado Pago y se renueva cada mes. Cancelas cuando
          quieras desde tu panel.
        </p>
      </div>
    </section>
  );
}
