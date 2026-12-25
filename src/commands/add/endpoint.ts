import { apiPath, camel, kebab, pascal } from "../../linter/place";
import { UsageError } from "../shared/context";
import type { Draft } from "./draft";
import { applicationOf, codeOf, type Names } from "./names";
import { addImport, appendToReturned, functionNamed, parse, relativeImport } from "./source";
import { contractOf, wireController } from "./wire";

const ACCESS = "@/shared-kernel/modules/http/access";

export type Endpoint = {
  operation: string;
  reads: boolean;
  paged: boolean;
  responds: boolean;
  file?: boolean;
  raw?: string;
  owned?: boolean;
};

const HELPERS = {
  api: ["apiResponses", "@/shared-kernel/modules/http/api-responses"],
  file: ["fileResponses", "@/shared-kernel/modules/http/file-responses"],
  raw: ["rawResponses", "@/shared-kernel/modules/http/raw-responses"],
} as const;

function replyOf(
  draft: Draft,
  endpoint: Endpoint,
  call: string,
): { helper: readonly [string, string]; action: string } {
  const kind = endpoint.raw === undefined ? (endpoint.file ? "file" : "api") : "raw";
  const helper = HELPERS[kind];
  if (!draft.exists(`${helper[1].replace("@/", "")}.ts`))
    throw new UsageError(
      `This project has no ${helper[1].replace("@/", "")}.ts; run bokman add kernel to add the files a newer bokman brought`,
    );
  if (kind === "raw" && !/\braw\s*:/.test(draft.read("shared-kernel/modules/http/access.ts")))
    throw new UsageError(
      "shared-kernel/modules/http/access.ts has no raw macro; add raw: (dictatedBy: string) => ({ detail: { description: dictatedBy } }) next to access in createAccessPlugin",
    );
  if (kind === "file") return { helper, action: `fileResponses.download(${call})` };
  const value = kind === "raw" ? "json" : "of";
  return {
    helper,
    action: endpoint.responds ? `${helper[0]}.${value}(${call})` : `{ ${call}; return ${helper[0]}.empty(); }`,
  };
}

export function addController(draft: Draft, x: Names, name: string, chosen?: string): string {
  if (!draft.exists("shared-kernel/modules/http/access.ts"))
    throw new UsageError("This project has no shared-kernel/modules/http; run bokman add kernel first");
  const file = `${x.base}/api/http/controllers/${name}.controller.ts`;
  const contract = contractOf(draft, x, chosen);
  if (!draft.exists(file)) {
    draft.create(
      file,
      `import { Elysia } from "elysia";
import type { AccessPlugin } from "${ACCESS}";
import type { ${contract.name} } from "${relativeImport(file, contract.file)}";

export function create${pascal(name)}Controller(_${x.m}: ${contract.name}, access: AccessPlugin) {
  return new Elysia({ prefix: "${apiPath(x.module, name)}" }).use(access);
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
  const owned = endpoint.owned ?? false;
  if (owned && !draft.read("shared-kernel/modules/http/access.ts").includes("getCallerIdAsync"))
    throw new UsageError(
      "shared-kernel/modules/http/access.ts cannot name the caller; add getCallerIdAsync(request): Promise<string | null> to AccessChecker and to its checkers, and decorate createAccessPlugin with getCallerIdAsync as the project template of bokman does",
    );
  const sent = [
    ...(hasBody ? ["...body"] : []),
    ...(!withId && !hasBody ? ["...query"] : []),
    ...(withId ? ["id: params.id"] : []),
    ...(owned ? ["ownerId: await getCallerIdAsync(request)"] : []),
  ];
  const request = sent.length === 1 && sent[0]!.startsWith("...") ? sent[0]!.slice(3) : `{ ${sent.join(", ")} }`;
  const inputs = [
    ...(withId ? ["params"] : []),
    ...(hasBody ? ["body"] : []),
    ...(endpoint.paged ? ["query"] : []),
    "request",
    ...(owned ? ["getCallerIdAsync"] : []),
  ];
  const call = `await ${module}.${camel(endpoint.operation)}Async(${request}, request.signal)`;
  const { helper, action } = replyOf(draft, endpoint, call);
  const open = endpoint.reads || owned;
  const access = open ? "authenticated" : `hasPermission(${x.R}Permissions.manage)`;
  const settings = [
    `access: ${access}`,
    ...(endpoint.raw === undefined ? [] : [`raw: ${JSON.stringify(endpoint.raw)}`]),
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
  text = addImport(text, helper[0], helper[1], false);
  if (endpoint.raw !== undefined)
    draft.next.push(
      `${endpoint.raw} cannot sign in: verify its signature or token in the handler, then set access: allowAnonymous on the route in ${draft.at(file)}`,
    );
  text = addImport(text, open ? "authenticated" : "hasPermission", ACCESS, false);
  if (!open) {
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
