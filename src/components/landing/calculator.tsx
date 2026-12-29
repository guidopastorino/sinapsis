"use client";

import { type CSSProperties, useId, useState } from "react";
import { formatNumber } from "@/lib/format";
import { PLANS } from "@/lib/plans";
import { RollingNumber } from "./rolling-number";

const DAYS = 30;
const WORKDAY_HOURS = 8;

/** Turns the visitor's own numbers into hours of work per month. */
export function Calculator() {
  const [questions, setQuestions] = useState(20);
  const [minutes, setMinutes] = useState(3);

  const monthly = questions * DAYS;
  const hours = Math.round((monthly * minutes) / 60);
  const workdays = Math.round(hours / WORKDAY_HOURS);

  return (
    <section className="border-y bg-card">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-20 lg:py-28">
        <div>
          <h2 className="font-semibold text-4xl leading-[1.05] tracking-tight sm:text-5xl">
            ¿Cuánto te lleva contestar a mano?
          </h2>
          <div className="mt-10 space-y-8">
            <Slider
              label="Preguntas que recibes por día"
              value={questions}
              onChange={setQuestions}
              min={5}
              max={100}
              step={5}
            />
            <Slider
              label="Minutos que te lleva cada una"
              value={minutes}
              onChange={setMinutes}
              min={1}
              max={10}
              step={1}
            />
          </div>
        </div>

        <output className="block">
          <span className="flex flex-wrap items-baseline gap-x-4 font-heading font-semibold tracking-[-0.035em]">
            <span className="text-[clamp(6rem,17vw,12rem)] leading-none">
              <RollingNumber value={hours} />
            </span>
            <span className="text-3xl sm:text-4xl">horas por mes</span>
          </span>
          <span className="mt-4 block max-w-[46ch] text-lg text-muted-foreground">
            Son {formatNumber(monthly)} preguntas
            {workdays > 1 &&
              `, unas ${workdays} jornadas de ${WORKDAY_HOURS} horas`}
            .{" "}
            {monthly <= PLANS.pro.responses
              ? `Entran en el plan Pro, que incluye ${formatNumber(PLANS.pro.responses)} respuestas.`
              : `El plan Pro cubre ${formatNumber(PLANS.pro.responses)} por mes.`}
          </span>
        </output>
      </div>
    </section>
  );
}

function Slider({
  label,
  value,
  onChange,
  min,
  max,
  step,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
}) {
  const id = useId();
  const filled = (value - min) / (max - min);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 text-lg">
        <label htmlFor={id}>{label}</label>
        <span
          aria-hidden="true"
          className="font-heading font-semibold text-2xl tabular-nums"
        >
          {value}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.valueAsNumber)}
        className="highlighter-range mt-3"
        style={{ "--filled": filled } as CSSProperties}
      />
    </div>
  );
}
