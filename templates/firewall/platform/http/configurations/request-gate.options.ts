import { z } from "zod";

const schema = z.object({
  CLIENT_ADDRESS_HEADER: z
    .string()
    .regex(/^[A-Za-z0-9-]+$/)
    .optional(),
});

export type RequestGateOptions = {
  readonly addressHeader: string | null;
  readonly openPaths: readonly string[];
  readonly unlimitedPaths: readonly string[];
};

export function readRequestGateOptions(
  environment: Readonly<Record<string, string | undefined>>,
  prefix: string,
): RequestGateOptions {
  const values = schema.parse(environment);

  return {
    addressHeader: values.CLIENT_ADDRESS_HEADER ?? null,
    openPaths: [`${prefix}/health`],
    unlimitedPaths: [],
  };
}
