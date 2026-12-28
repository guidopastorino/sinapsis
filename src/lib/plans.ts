import { formatNumber } from "./format";

type Plan = {
  name: string;
  /** Pesos per month. */
  price: number;
  /** Answers to customers per period. */
  responses: number;
  /** Answers to the team's own tests. Null: they come out of `responses`. */
  testResponses: number | null;
};

export const PLANS = {
  free: { name: "Free", price: 0, responses: 10, testResponses: null },
  pro: { name: "Pro", price: 24_900, responses: 2000, testResponses: 200 },
} as const satisfies Record<string, Plan>;

export type PlanId = keyof typeof PLANS;

export const MAX_DOCUMENTS = 30;

export const PRO_FEATURES = [
  `${formatNumber(PLANS.pro.responses)} respuestas a clientes por mes`,
  `${PLANS.pro.testResponses} pruebas por mes desde el panel, aparte`,
  `Hasta ${MAX_DOCUMENTS} documentos`,
  "Historial completo de conversaciones",
];
