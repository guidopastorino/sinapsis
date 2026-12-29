import { formatNumber } from "@/lib/format";

const DIGITS = Array.from({ length: 10 }, (_, digit) => digit);

/** A number whose digits roll to their new value, like an odometer. */
export function RollingNumber({ value }: { value: number }) {
  const text = formatNumber(value);
  return (
    <span className="inline-flex tabular-nums leading-none">
      <span className="sr-only">{text}</span>
      {Array.from(text, (character, index) => {
        // Counted from the right, so the units stay the units.
        const key = text.length - index;
        const digit = Number(character);
        return (
          <span key={key} aria-hidden="true" className="odometer">
            {Number.isNaN(digit) ? (
              character
            ) : (
              <span
                className="odometer-reel"
                style={{ translate: `0 ${digit * -10}%` }}
              >
                {DIGITS.map((option) => (
                  <span key={option}>{option}</span>
                ))}
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
