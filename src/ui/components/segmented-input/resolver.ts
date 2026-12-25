import type { SegmentedInputChoice, SegmentedInputEdit, SegmentedInputField, SegmentedInputNumber } from "./type";

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function typeDigit(segment: SegmentedInputNumber, digit: string): { value: string; full: boolean } {
  const joined = segment.value.length >= segment.length ? digit : segment.value + digit;
  const number = Number(joined);
  const overflow = number > segment.max;
  const value = overflow ? digit : joined;
  const full = value.length >= segment.length || Number(value) * 10 > segment.max;

  return {
    value: full ? String(clamp(Number(value), segment.min, segment.max)).padStart(segment.length, "0") : value,
    full,
  };
}

export function stepNumber(segment: SegmentedInputNumber, step: number): string {
  const span = segment.max - segment.min + 1;
  const current = segment.value === "" ? (step > 0 ? segment.min - 1 : segment.max + 1) : Number(segment.value);
  const next = ((((current - segment.min + step) % span) + span) % span) + segment.min;

  return String(next).padStart(segment.length, "0");
}

export function stepChoice(segment: SegmentedInputChoice, step: number): string {
  const index = segment.options.indexOf(segment.value);
  const count = segment.options.length;

  return segment.options[((((index < 0 ? (step > 0 ? -1 : 0) : index) + step) % count) + count) % count]!;
}

export function typeChoice(segment: SegmentedInputChoice, letter: string): string | undefined {
  return segment.options.find((option) => option.toLowerCase().startsWith(letter.toLowerCase()));
}

const STEPS: Record<string, number> = { ArrowUp: 1, ArrowDown: -1 };
const MOVES: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

function typed(segment: SegmentedInputField, key: string): SegmentedInputEdit {
  if (segment.kind === "choice") {
    return key.length === 1 ? { value: typeChoice(segment, key) ?? segment.value } : {};
  }

  if (!/^\d$/.test(key)) {
    return {};
  }

  const { value, full } = typeDigit(segment, key);

  return { value, move: full ? 1 : undefined };
}

export function resolveKey(segment: SegmentedInputField, key: string): SegmentedInputEdit {
  if (STEPS[key]) {
    return { value: segment.kind === "number" ? stepNumber(segment, STEPS[key]) : stepChoice(segment, STEPS[key]) };
  }

  if (MOVES[key]) {
    return { move: MOVES[key] };
  }

  if (key === "Backspace" || key === "Delete") {
    return { value: "", move: segment.value === "" ? -1 : undefined };
  }

  return typed(segment, key);
}
