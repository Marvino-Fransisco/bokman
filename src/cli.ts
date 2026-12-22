#!/usr/bin/env node
import { parseArgs } from "node:util";
import { UsageError, version } from "./commands/shared/context";

const USAGE = `Usage:
  bokman setup [dir]                 asks for everything in a terminal
  bokman setup [dir] --yes [--only <components>] [--strict | --report | --mode sonar=report,style=strict]
               [--skills-conflict keep|override] [--hooks] [--no-install] [--dry-run]
  bokman doctor [dir] [--only <components>]
  bokman uninstall [dir] [--only <components>] [--yes] [--dry-run]
  bokman clean [scan] <build | reports | packages | all> [--projects <dir>] [--yes]
  bokman test [bun test options]
  bokman test mutate [--module <module>]
  bokman test perf <scenario> --base-url <url> [--token <token>] [--env VUS=10]
  bokman check [dir]
  bokman refactor <start | analyze | plan [--check] | next | status>
  bokman refactor <scenarios [--check] | baseline | verify> <module>
  bokman refactor why <file> --node <table or capability>
  bokman add module <name> --aggregate <root> [--dry-run]
  bokman check config [dir]
  bokman check env [dir] [--list]    unused keys of .env, or every variable the source reads
  bokman add kernel [--dry-run]
  bokman add database [--dry-run]
  bokman add firewall [--dry-run]
  bokman reset firewall (--all | --user <id> | --ip <address>) [--redis <url>] [--environment development] [--prefix <prefix>] [--yes]
  bokman add aggregate <name> --module <module> [--crud [--http]] [--owned] [--fields "title:string,note:string?"]
  bokman add entity <name> --module <module> --aggregate <root> [--fields "quantity:integer"]
  bokman add field <name> --module <module> --aggregate <root> --type <type> [--entity <child>]
  bokman add command <name> --module <module> --aggregate <root> [--http [--raw "<who dictates the reply>"] | --permission]
  bokman add query <name> --module <module> --aggregate <root> [--paged] [--http [--file | --raw "<who dictates the reply>"]]
  bokman add controller <name> --module <module>
  bokman add test <kind> <name> --module <module>
  bokman add value-object <name> --module <module> [--aggregate <root>]
  bokman add domain-service <name> --module <module> --aggregates <root>,<root>
  bokman add worker <name> --module <module>
  bokman add <external-request | external-response> <name> --module <module> --provider <provider> [--api-version 1]
  bokman add ui                       installs the UI library in a Next.js project
  bokman add view <name> --module <module>
  bokman add component <name>         in the UI library, the src/ui folder of bokman
  bokman format [dir]
  bokman fix [dir]
  bokman fix async [dir]
  bokman fix structure [dir] [--plan]
  bokman list
  bokman explain <BKMnnn | BKUnnn>

Components: rules, skills, format, database, hooks, codex, pi, debugger, lsp`;

async function rules(command: string, id: string | undefined): Promise<number> {
  const all = [
    ...(await import("./rules/backend")).architectureRules,
    ...(await import("./rules/frontend")).frontendRules,
  ];
  if (command === "list") {
    console.log(all.map((item) => `${item.id}  ${item.title}`).join("\n"));
    return 0;
  }
  const rule = all.find((item) => item.id === id?.toUpperCase());
  if (!rule) throw new UsageError(`No rule is named '${id ?? ""}'; bokman list shows them all`);
  console.log(`${rule.id}: ${rule.title}\n\nWhy: ${rule.why}\nFix: ${rule.fix}`);
  return 0;
}

async function run(): Promise<number> {
  const [name, ...rest] = process.argv.slice(2);
  if (name === "test" && !/^(mutate|perf|-h|--help)$/.test(rest[0] ?? ""))
    return (await import("./commands/check/test")).runTests(rest);
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      strict: { type: "boolean" },
      report: { type: "boolean" },
      hooks: { type: "boolean" },
      hook: { type: "boolean" },
      yes: { type: "boolean", short: "y" },
      check: { type: "boolean" },
      list: { type: "boolean" },
      table: { type: "string" },
      node: { type: "string" },
      all: { type: "boolean" },
      user: { type: "string" },
      ip: { type: "string" },
      redis: { type: "string" },
      environment: { type: "string" },
      prefix: { type: "string" },
      only: { type: "string" },
      mode: { type: "string" },
      "skills-conflict": { type: "string" },
      projects: { type: "string" },
      "base-url": { type: "string" },
      token: { type: "string" },
      env: { type: "string", multiple: true },
      module: { type: "string" },
      aggregates: { type: "string" },
      provider: { type: "string" },
      entity: { type: "string" },
      type: { type: "string" },
      fields: { type: "string" },
      controller: { type: "string" },
      contract: { type: "string" },
      crud: { type: "boolean" },
      http: { type: "boolean" },
      permission: { type: "boolean" },
      paged: { type: "boolean" },
      raw: { type: "string" },
      file: { type: "boolean" },
      owned: { type: "boolean" },
      "no-install": { type: "boolean" },
      "dry-run": { type: "boolean" },
      aggregate: { type: "string" },
      plan: { type: "boolean" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
      "api-version": { type: "string" },
    },
  });
  const [command, first, second, third] = positionals;
  if (values.version) {
    console.log(version);
    return 0;
  }
  if (values.help || !command) {
    console.log(USAGE);
    return values.help ? 0 : 2;
  }
  const dryRun = values["dry-run"] ?? false;
  if (command === "setup" || command === "install") {
    if (values.strict && values.report) throw new UsageError("Choose --strict or --report");
    const { parseComponents, parseModes } = await import("./commands/setup/components");
    const conflict = values["skills-conflict"];
    if (conflict && !/^(keep|override)$/.test(conflict))
      throw new UsageError("--skills-conflict takes keep or override");
    const { interactive } = await import("./commands/shared/output");
    const ask = interactive() && !values.yes && !dryRun;
    const start = ask
      ? (await import("./commands/setup/wizard")).wizard
      : (await import("./commands/setup/setup")).setup;
    return start({
      target: first ?? ".",
      ...(values.strict ? { mode: "strict" } : values.report ? { mode: "report" } : {}),
      dryRun,
      install: !values["no-install"],
      hooks: values.hooks ?? false,
      ...(values.mode ? { modes: parseModes(values.mode) } : {}),
      ...(values.only ? { components: parseComponents(values.only) } : {}),
      ...(conflict ? { replaceSkills: conflict === "override" } : {}),
    });
  }
  if (command === "doctor" || command === "uninstall") {
    const only = (await import("./commands/setup/components")).parseComponents(values.only ?? "");
    if (command === "doctor") return (await import("./commands/setup/doctor")).doctor(first ?? ".", only);
    return (await import("./commands/setup/uninstall")).uninstall(first ?? ".", {
      only,
      yes: values.yes ?? false,
      dryRun,
    });
  }
  if (command === "refactor")
    return (await import("./commands/refactor")).refactor(first, second, {
      check: values.check ?? false,
      ...((values.node ?? values.table) ? { node: values.node ?? values.table } : {}),
    });
  if (command === "clean")
    return (await import("./commands/setup/clean")).clean(positionals.slice(1), {
      yes: values.yes ?? false,
      ...(values.projects ? { projects: values.projects } : {}),
    });
  if (command === "test" && first === "mutate") return (await import("./commands/check/test")).mutate(values.module);
  if (command === "test" && first === "perf")
    return (await import("./commands/check/test")).perf(second, {
      env: values.env ?? [],
      ...(values["base-url"] ? { baseUrl: values["base-url"] } : {}),
      ...(values.token ? { token: values.token } : {}),
    });
  if (command === "guard") return (await import("./commands/check/guard")).guard();
  if (command === "check" && first === "config")
    return (await import("./commands/check/verify-config")).verifyConfig(second ?? ".");
  if (command === "check" && first === "env")
    return (await import("./commands/check/env")).checkEnv(second ?? ".", values.list ?? false);
  if (command === "check") return (await import("./commands/check/check")).check(first ?? ".", values.hook ?? false);
  if (command === "add" && first === "kernel") return (await import("./commands/setup/setup")).addKernel(".", dryRun);
  if (command === "add" && first === "database")
    return (await import("./commands/setup/setup")).addDatabase(".", dryRun);
  if (command === "add" && first === "ui") return (await import("./commands/add/frontend")).addUi(".", dryRun);
  if (command === "add" && first === "component" && second)
    return (await import("./commands/add/frontend")).addComponent(".", second, dryRun);
  if (command === "add" && first === "view" && second)
    return (await import("./commands/add/frontend")).addView(".", second, values.module, dryRun);
  if (command === "add" && first === "firewall")
    return (await import("./commands/add/firewall")).addFirewall(".", dryRun);
  if (command === "reset")
    return (await import("./commands/reset/reset")).reset(first, {
      all: values.all ?? false,
      yes: values.yes ?? false,
      ...(values.user === undefined ? {} : { user: values.user }),
      ...(values.ip === undefined ? {} : { ip: values.ip }),
      ...(values.redis ? { redis: values.redis } : {}),
      ...(values.environment ? { environment: values.environment } : {}),
      ...(values.prefix ? { prefix: values.prefix } : {}),
    });
  if (command === "format") return (await import("./commands/check/format")).format(first ?? ".");
  if (command === "add" && first === "test" && second && third)
    return (await import("./commands/add/scaffold")).scaffold({
      target: ".",
      kind: `test:${second}`,
      name: third,
      dryRun,
      ...(values.module ? { module: values.module } : {}),
    });
  if (command === "add" && first === "module" && second && values.aggregate)
    return (await import("./commands/add/module")).addModule({
      target: ".",
      name: second,
      aggregate: values.aggregate,
      dryRun,
    });
  if (command === "add" && first && first !== "module" && second)
    return (await import("./commands/add/scaffold")).scaffold({
      target: ".",
      kind: first,
      name: second,
      dryRun,
      ...values,
      ...(values["api-version"] ? { apiVersion: values["api-version"] } : {}),
    });
  if (command === "fix" && first === "structure")
    return (await import("./commands/structure/structure")).fixStructure(second ?? ".", values.plan ?? false);
  if (command === "fix" && first === "async")
    return (await import("./commands/structure/rename")).renameAsync(second ?? ".");
  if (command === "fix") return (await import("./commands/check/check")).fix(first ?? ".");
  if (command === "list" || command === "explain") return rules(command, first);
  throw new UsageError(USAGE);
}

run().then(
  (code) => {
    process.exitCode = code;
  },
  (error: unknown) => {
    const usage = error instanceof UsageError || (error as { code?: string }).code?.startsWith("ERR_PARSE_ARGS");
    console.error(usage ? (error as Error).message : error);
    process.exitCode = 2;
  },
);
