import { z } from "zod";

const schema = z.object({ DATABASE_URL: z.url() });

export type DatabaseOptions = {
  readonly url: string;
};

export function readDatabaseOptions(
  environment: Readonly<Record<string, string | undefined>>,
): DatabaseOptions {
  return { url: schema.parse(environment).DATABASE_URL };
}
