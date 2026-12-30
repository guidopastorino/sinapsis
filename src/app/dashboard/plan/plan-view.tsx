"use client";

import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { CheckIcon, RefreshCwIcon } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { QueryState } from "@/components/dashboard/query-state";
import { UsageMeter } from "@/components/dashboard/usage-meter";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { api } from "@/lib/api-client";
import { formatDate, formatPesos } from "@/lib/format";
import { PLANS, PRO_FEATURES } from "@/lib/plans";
import { billingQuery, workspaceQuery } from "@/lib/queries";
import type { Billing } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PlanView() {
  const [billing, workspace] = useQueries({
    queries: [billingQuery, workspaceQuery],
  });
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Plan" />
      <QueryState query={workspace}>
        {({ role }) => (
          <QueryState query={billing}>
            {(data) => (
              <div className="space-y-6">
                <CurrentPlan billing={data} />
                <Subscription billing={data} isOwner={role === "owner"} />
              </div>
            )}
          </QueryState>
        )}
      </QueryState>
    </div>
  );
}

function CurrentPlan({ billing }: { billing: Billing }) {
  const { plan, periodEnd, responses, testResponses, subscription } = billing;
  const state = subscription?.state;
  const willRenew = state === "active" || state === "overdue";
  const isEnding = plan === "pro" && !willRenew;
  return (
    <section className="space-y-5 rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-semibold text-lg">Consumo</h2>
        <Badge variant={plan === "pro" ? "default" : "secondary"}>
          Plan {PLANS[plan].name}
        </Badge>
        <RefreshButton />
      </div>
      <UsageMeter
        label={
          testResponses
            ? "Respuestas a clientes"
            : "Respuestas, incluidas tus pruebas"
        }
        {...responses}
      />
      {testResponses && (
        <UsageMeter label="Pruebas desde el panel" {...testResponses} />
      )}
      {state !== "overdue" && (
        <p className="text-muted-foreground text-sm">
          {isEnding
            ? `Tu plan Pro termina el ${formatDate(periodEnd)}.`
            : `El consumo vuelve a cero el ${formatDate(periodEnd)}.`}
        </p>
      )}
    </section>
  );
}

function RefreshButton() {
  const { refetch, isFetching } = useQuery(billingQuery);
  const refresh = async () => {
    const { error } = await refetch();
    if (error) toast.error(error.message);
  };
  return (
    <Button
      variant="ghost"
      size="icon"
      className="ml-auto"
      aria-label="Actualizar consumo"
      title="Actualizar consumo"
      disabled={isFetching}
      onClick={refresh}
    >
      <RefreshCwIcon className={cn(isFetching && "animate-spin")} />
    </Button>
  );
}

function Subscription({
  billing,
  isOwner,
}: {
  billing: Billing;
  isOwner: boolean;
}) {
  const { plan, subscription } = billing;
  const state = subscription?.state;
  const canSubscribe = !state || state === "paused";

  return (
    <section className="space-y-5 rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-semibold text-lg">Plan {PLANS.pro.name}</h2>
        <p>
          <span className="font-heading font-semibold text-2xl">
            {formatPesos(subscription?.amount ?? PLANS.pro.price)}
          </span>{" "}
          <span className="text-muted-foreground text-sm">por mes</span>
        </p>
      </div>
      <ul className="space-y-2">
        {PRO_FEATURES.map((feature) => (
          <li key={feature} className="flex gap-2.5">
            <CheckIcon
              aria-hidden="true"
              className="mt-1 size-4 shrink-0 text-success"
            />
            {feature}
          </li>
        ))}
      </ul>

      <SubscriptionNote billing={billing} />

      {!isOwner ? (
        <p className="text-muted-foreground text-sm">
          Solo el propietario puede cambiar el plan.
        </p>
      ) : canSubscribe ? (
        <SubscribeButton
          label={
            plan === "pro" || state === "paused"
              ? "Volver a suscribirme"
              : "Pasar a Pro"
          }
        />
      ) : (
        <CancelButton billing={billing} />
      )}
    </section>
  );
}

function SubscriptionNote({ billing }: { billing: Billing }) {
  const { plan, periodEnd, subscription } = billing;
  if (!subscription) {
    if (plan !== "pro") return null;
    return (
      <p>
        Cancelaste la renovación. Si vuelves a suscribirte ahora, se cobra en el
        momento y empieza un mes nuevo.
      </p>
    );
  }
  switch (subscription.state) {
    case "activating":
      return (
        <output className="flex gap-2.5">
          <Spinner aria-hidden="true" className="mt-1 shrink-0" />
          Mercado Pago está procesando el primer cobro. Puede tardar un rato: tu
          plan se activa solo, aunque cierres esta página.
        </output>
      );
    case "active":
      return <p>Se renueva el {formatDate(periodEnd)} con Mercado Pago.</p>;
    case "overdue":
      return (
        <p className="text-destructive">
          Todavía no pudimos cobrar la renovación. Revisa tu medio de pago en
          Mercado Pago.
        </p>
      );
    case "paused":
      return (
        <p className="text-destructive">
          La suscripción está pausada en Mercado Pago y no se renueva. Vuelve a
          suscribirte para seguir en Pro.
        </p>
      );
  }
}

function SubscribeButton({ label }: { label: string }) {
  const subscribe = useMutation({
    mutationFn: () =>
      api<{ checkoutUrl: string }>("/api/billing", { method: "POST" }),
    onSuccess: ({ checkoutUrl }) => window.location.assign(checkoutUrl),
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="space-y-3">
      <Button
        size="lg"
        className="w-full"
        disabled={subscribe.isPending}
        onClick={() => subscribe.mutate()}
      >
        {subscribe.isPending && <Spinner />}
        {label}
      </Button>
      <p className="text-muted-foreground text-sm">
        Pagas en Mercado Pago y vuelves aquí con el plan activo.
      </p>
    </div>
  );
}

function CancelButton({ billing }: { billing: Billing }) {
  const queryClient = useQueryClient();
  const cancel = useMutation({
    mutationFn: () => api<Billing>("/api/billing", { method: "DELETE" }),
    onSuccess: (saved) => {
      queryClient.setQueryData(billingQuery.queryKey, saved);
      toast.success("Suscripción cancelada");
    },
    onError: (error) => toast.error(error.message),
  });
  const isActive = billing.subscription?.state === "active";

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" disabled={cancel.isPending}>
          {cancel.isPending && <Spinner />}
          Cancelar suscripción
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Cancelar la suscripción?</AlertDialogTitle>
          <AlertDialogDescription>
            {isActive
              ? `No se te vuelve a cobrar y sigues en Pro hasta el ${formatDate(billing.periodEnd)}. Después, tu agente pasa al plan Free, con ${PLANS.free.responses} respuestas por mes.`
              : `No se te vuelve a cobrar. Tu agente queda en el plan Free, con ${PLANS.free.responses} respuestas por mes.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Volver</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => cancel.mutate()}
          >
            Cancelar suscripción
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
