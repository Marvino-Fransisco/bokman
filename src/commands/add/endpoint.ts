import { camel, kebab, pascal } from "../../linter/place";
import { UsageError } from "../shared/context";
import type { Draft } from "./draft";
import { applicationOf, codeOf, type Names } from "./names";
import { addImport, appendToReturned, functionNamed, parse, relativeImport } from "./source";
import { contractOf, wireController } from "./wire";

const ACCESS = "@/platform/http/access";

export type Endpoint = { operation: string; reads: boolean; paged: boolean; responds: boolean };

export function addController(draft: Draft, x: Names, name: string, chosen?: string): string {
  if (!draft.exists("platform/http/access.ts"))
    throw new UsageError("This project has no platform/http; run bokman add kernel first");
  const file = `${x.base}/api/http/controllers/${name}.controller.ts`;
  const contract = contractOf(draft, x, chosen);
  if (!draft.exists(file)) {
    draft.create(
      file,
      `import { Elysia } from "elysia";
import type { AccessPlugin } from "${ACCESS}";
import type { ${contract.name} } from "${relativeImport(file, contract.file)}";

export function create${pascal(name)}Controller(_${x.m}: ${contract.name}, access: AccessPlugin) {
  return new Elysia({ prefix: "/${name}" }).use(access);
}
`,
    );
    wireController(draft, x, name, contract);
  }
  return file;
}

export function addPermission(draft: Draft, x: Names): void {
  const file = `${applicationOf(x)}/permissions/${x.root}.permissions.ts`;
  if (draft.exists(file)) return;
  draft.create(
    file,
    `export const ${x.R}Permissions = {
  manage: "${codeOf(x).split(".").map(kebab).join(".")}.manage",
} as const;
`,
  );
  draft.next.push(`grant ${x.R}Permissions.manage to the people who may change ${x.folder}`);
}

function routeOf(x: Names, { operation, reads, paged }: Endpoint): { verb: string; route: string } {
  const words = `-${operation}-`.replace(`-${x.folder}-`, "-").replace(`-${x.root}-`, "-").replace(/^-|-$/g, "");
  if (reads) return { verb: "get", route: paged ? "" : "/:id" };
  if (/^(create|add)$/.test(words)) return { verb: "post", route: "" };
  if (/^(update|edit)$/.test(words)) return { verb: "put", route: "/:id" };
  if (/^(delete|remove)$/.test(words)) return { verb: "delete", route: "/:id" };
  return { verb: "post", route: `/:id/${words || operation}` };
}

export function addEndpoint(
  draft: Draft,
  x: Names,
  endpoint: Endpoint,
  options: { controller?: string; contract?: string },
): void {
  const name = kebab(options.controller ?? x.folder).replace(/-controller$/, "");
  const file = addController(draft, x, name, options.contract);
  const { verb, route } = routeOf(x, endpoint);
  const factory = `create${pascal(name)}Controller`;
  let text = draft.read(file);
  if (new RegExp(`\\.${verb}\\(\\s*"${route}"`).test(text))
    throw new UsageError(
      `${draft.at(file)} already answers ${verb.toUpperCase()} '${route}'; pass another one with --controller`,
    );
  const module = functionNamed(parse(text), factory)?.parameters[0]?.name.getText().replace(/^_/, "");
  if (!module) throw new UsageError(`${draft.at(file)} has no ${factory}(module, access); nothing was changed`);
  text = text.replace(new RegExp(`\\b_${module}:`), `${module}:`);

  const withId = route !== "";
  const hasBody = verb === "put" || (verb === "post" && !withId);
  const body = `${camel(endpoint.operation)}Body`;
  const request = withId ? (hasBody ? "{ ...body, id: params.id }" : "{ id: params.id }") : hasBody ? "body" : "query";
  const inputs = [
    ...(withId ? ["params"] : []),
    ...(hasBody ? ["body"] : []),
    ...(endpoint.paged ? ["query"] : []),
    "request",
  ];
  const call = `await ${module}.${camel(endpoint.operation)}Async(${request}, request.signal)`;
  const action = endpoint.responds ? `apiResponses.of(${call})` : `{ ${call}; return apiResponses.empty(); }`;
  const access = endpoint.reads ? "authenticated" : `hasPermission(${x.R}Permissions.manage)`;
  const settings = [
    `access: ${access}`,
    ...(withId ? ["params: idParams"] : []),
    ...(hasBody ? [`body: ${body}`] : []),
    ...(endpoint.paged ? ["query: pageQuery"] : []),
  ];
  const schemas = [
    ...(withId && !text.includes("const idParams")
      ? ['const idParams = t.Object({ id: t.String({ format: "uuid" }) });']
      : []),
    ...(endpoint.paged && !text.includes("const pageQuery")
      ? [
          "const pageQuery = t.Object({ page: t.Optional(t.Integer({ minimum: 1 })), pageSize: t.Optional(t.Integer({ minimum: 1 })) });",
        ]
      : []),
    ...(hasBody ? [`const ${body} = t.Object({});`] : []),
  ];
  const added = appendToReturned(
    text,
    factory,
    `.${verb}("${route}", async ({ ${inputs.join(", ")} }) => ${action}, { ${settings.join(", ")} })`,
  );
  if (!added) throw new UsageError(`${draft.at(file)} does not return its Elysia instance; nothing was changed`);
  text =
    schemas.length > 0
      ? added.replace(/\nexport (function|const) create/, (match) => `\n${schemas.join("\n")}\n${match}`)
      : added;
  if (schemas.length > 0) text = addImport(text, "t", "elysia", false);
  text = addImport(text, "apiResponses", "@/platform/http/api-responses", false);
  text = addImport(text, endpoint.reads ? "authenticated" : "hasPermission", ACCESS, false);
  if (!endpoint.reads) {
    addPermission(draft, x);
    text = addImport(
      text,
      `${x.R}Permissions`,
      relativeImport(file, `${applicationOf(x)}/permissions/${x.root}.permissions.ts`),
      false,
    );
  }
  draft.set(file, text);
}
