import { z } from "zod";
import { AGENT_LANGUAGE_CODES } from "./languages";

export const loginSchema = z.object({
  email: z.email("Ingresa un email válido"),
  password: z.string().min(1, "Ingresa tu contraseña"),
});

export const signUpSchema = z.object({
  name: z.string().trim().min(1, "Ingresa tu nombre").max(80),
  email: z.email("Ingresa un email válido"),
  password: z
    .string()
    .min(8, "Usa al menos 8 caracteres")
    .max(128, "Usa 128 caracteres como máximo"),
});

export const slugSchema = z
  .string()
  .min(3, "Usa al menos 3 caracteres")
  .max(48, "Usa 48 caracteres como máximo")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Usa solo minúsculas, números y guiones entre palabras",
  );

export const organizationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Usa al menos 2 caracteres")
    .max(80, "Usa 80 caracteres como máximo"),
  slug: slugSchema,
});

export const AGENT_TONES = ["friendly", "professional", "concise"] as const;
export const AGENT_STATUSES = ["draft", "published", "paused"] as const;

export const agentSettingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Ingresa el nombre del agente")
    .max(60, "Usa 60 caracteres como máximo"),
  welcomeMessage: z
    .string()
    .trim()
    .min(1, "Ingresa un mensaje de bienvenida")
    .max(500, "Usa 500 caracteres como máximo"),
  language: z.enum(AGENT_LANGUAGE_CODES),
  tone: z.enum(AGENT_TONES),
  instructions: z.string().trim().max(4000, "Usa 4000 caracteres como máximo"),
});

export const agentPatchSchema = agentSettingsSchema
  .extend({ status: z.enum(AGENT_STATUSES) })
  .partial();

export const payerSchema = z.object({
  payerEmail: z.email("Ingresa un email válido").toLowerCase(),
});

export const MAX_MESSAGE_LENGTH = 2000;

export const chatRequestSchema = z.object({
  conversationId: z.uuid(),
  messageId: z.uuid(),
  message: z
    .string()
    .trim()
    .min(1, "Escribe un mensaje")
    .max(
      MAX_MESSAGE_LENGTH,
      `El mensaje puede tener hasta ${MAX_MESSAGE_LENGTH} caracteres`,
    ),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type PayerInput = z.infer<typeof payerSchema>;
export type OrganizationInput = z.infer<typeof organizationSchema>;
export type AgentSettings = z.infer<typeof agentSettingsSchema>;
export type AgentPatch = z.infer<typeof agentPatchSchema>;
export type AgentStatus = (typeof AGENT_STATUSES)[number];
export type AgentTone = (typeof AGENT_TONES)[number];
