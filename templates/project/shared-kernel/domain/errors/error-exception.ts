import type { ErrorDefinition } from "./error-definition";

export class ErrorException extends Error {
  readonly definition: ErrorDefinition;

  constructor(definition: ErrorDefinition, options?: ErrorOptions) {
    super(`[${definition.code}] ${definition.message}`, options);
    this.name = "ErrorException";
    this.definition = definition;
  }

  with(context: Readonly<Record<string, string | number | boolean>>): this {
    const details = Object.entries(context).map(([key, value]) => `${key}=${value}`);

    this.message = `${this.message} (${details.join(", ")})`;

    return this;
  }
}
