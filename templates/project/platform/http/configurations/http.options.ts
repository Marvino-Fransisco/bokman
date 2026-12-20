import { z } from "zod";

const DEFAULT_PORT = 3000;
const MAX_PORT = 65_535;

const schema = z.object({
  PORT: z.coerce.number().int().min(1).max(MAX_PORT).default(DEFAULT_PORT),
  API_PREFIX: z
    .string()
    .regex(/^(\/[\w-]+)+$/)
    .default("/api"),
});

export type HttpOptions = {
  readonly port: number;
  readonly prefix: string;
};

export function readHttpOptions(
  environment: Readonly<Record<string, string | undefined>>,
): HttpOptions {
  const values = schema.parse(environment);

  return { port: values.PORT, prefix: values.API_PREFIX };
}
