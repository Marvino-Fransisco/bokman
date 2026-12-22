import {
  annotation,
  callee,
  contractOf,
  declarations,
  isFunction,
  isTable,
  nameOf,
  receiver,
  rootName,
  unwrap,
  walk,
  type Declaration,
  type Node,
} from "../../linter/ast";
import { define } from "../../linter/define";
import {
  camel,
  isAdapterPlace,
  isOutbound,
  isRegistration,
  isRepositoryContract,
  kebab,
  pascal,
  plural,
  type Place,
} from "../../linter/place";

const inInfrastructure = (place: Place) => place.area === "modules" && place.layer === "infrastructure";
const isQueryPlace = (place: Place) => inInfrastructure(place) && place.folder === "queries";
const queries = (items: Declaration[]) => items.filter((item) => contractOf(item) === "Query");
const TECHNOLOGY = /(Postgres|PostgreSql|Pg|Drizzle|Redis|S3|Smtp|Kafka|Rabbit|Supabase|Elysia|Http|Mongo|Prisma)/;
const tableOf = (call: Node) => String(call.arguments[0]?.value ?? "");

export const infrastructureRules = [
  define({
    id: "BKM002",
    title: "Queries implement Query<TInput, TOutput>",
    why: "Infrastructure queries are used through one shared contract.",
    fix: "Declare the return type Query<TInput, TOutput> on the factory, or move the file out of queries.",
    check(scope) {
      if (!isQueryPlace(scope.place) || /projection$/.test(scope.place.base)) return;
      if (queries(scope.declarations).length === 0)
        scope.report(scope.program, `'${scope.place.file}' does not implement Query.`);
    },
  }),
  define({
    id: "BKM004",
    title: "Query implementations live in a postgresql queries folder",
    why: "A read query is database code and lives with the module's infrastructure, in the folder of its aggregate.",
    fix: "Move it to modules/<module>/infrastructure/postgresql/<aggregate>/queries.",
    check(scope) {
      if (scope.place.area !== "modules" || (isQueryPlace(scope.place) && scope.place.folders[0] === "postgresql"))
        return;
      queries(scope.declarations).forEach((item) =>
        scope.report(item.node, `'${item.name}' implements Query outside postgresql queries.`),
      );
    },
  }),
  define({
    id: "BKM011",
    title: "Provider adapters are named <Provider><Capability>",
    why: "The name shows which provider implements which capability.",
    fix: "Name the factory create<Provider><Capability> and the file after it.",
    check(scope) {
      if (!isAdapterPlace(scope.place)) return;
      const contracts = new Set(
        scope.imports.filter((item) => item.target && isOutbound(item.target)).flatMap((item) => item.names),
      );
      for (const item of scope.declarations) {
        const contract = contractOf(item);
        if (!contracts.has(contract)) continue;
        const name = item.name.replace(/^create/, "");
        if (!name.endsWith(contract) || name === contract)
          scope.report(item.node, `'${item.name}' implements '${contract}' without naming the provider.`);
        else if (pascal(scope.place.base) !== name)
          scope.report(item.node, `'${scope.place.file}' is not named '${kebab(name)}.ts'.`);
      }
    },
  }),
  define({
    id: "BKM012",
    title: "Contracts are technology-agnostic",
    why: "A contract must survive a change of provider.",
    fix: "Name and shape the contract after the capability and keep provider types in infrastructure.",
    check(scope) {
      if (!isOutbound(scope.place) && !isRepositoryContract(scope.place)) return;
      scope.imports
        .filter((item) => !item.target)
        .forEach((item) => scope.report(item.node, `A contract imports the package '${item.source}'.`));
      scope.declarations
        .filter((item) => TECHNOLOGY.test(item.name))
        .forEach((item) => scope.report(item.node, `'${item.name}' names a technology.`));
    },
  }),
  define({
    id: "BKM022",
    title: "Database I/O is awaited",
    why: "A statement nobody awaits runs late, or not at all, and its failure is lost.",
    fix: "Await or return the statement.",
    check(scope) {
      return {
        "ExpressionStatement > CallExpression"(node: Node) {
          if (!/^(db|tx|database|transaction)$/.test(rootName(node))) return;
          let outer = node.parent;
          while (outer && !isFunction(outer)) outer = outer.parent;
          scope.report(
            node,
            "A database statement is not awaited.",
            outer?.async ? (fixer) => fixer.insertTextBefore(node, "await ") : undefined,
          );
        },
      };
    },
  }),
  define({
    id: "BKM030",
    title: "Repositories load and save one aggregate",
    why: "A join or projection is a read model and belongs in a query.",
    fix: "Move the read to a Query that returns a Result.",
    check(scope) {
      if (!inInfrastructure(scope.place) || scope.place.folder !== "repositories") return;
      const owner = scope.place.folders.slice(0, -1).join("/");
      const repository = scope.declarations.some((item) => contractOf(item).endsWith("Repository"));
      const foreign = new Set(
        !repository
          ? []
          : scope.imports
              .filter(
                (item) =>
                  item.target &&
                  /\.schema$/.test(item.target.base) &&
                  item.target.folders.slice(0, -1).join("/") !== owner,
              )
              .flatMap((item) => item.names),
      );
      return {
        CallExpression(node: Node) {
          const name = callee(node);
          if (/^(left|right|inner|full|cross)Join(Lateral)?$/.test(name))
            scope.report(node, `${name} is used in a repository.`);
          if (
            /^select(Distinct)?$/.test(name) &&
            node.arguments[0]?.type === "ObjectExpression" &&
            node.arguments[0].properties.length > 1
          )
            scope.report(node, "A projection is used in a repository.");
          const table = nameOf(node.arguments[0]);
          if (/^(from|insert|update|delete)$/.test(name) && foreign.has(table))
            scope.report(node, `'${table}' is not part of this aggregate.`);
        },
      };
    },
  }),
  define({
    id: "BKM032",
    title: "Queries never write or lock",
    why: "Queries only read, so they can be repeated and cached.",
    fix: "Move the statement to a repository.",
    check(scope) {
      if (!isQueryPlace(scope.place)) return;
      return {
        CallExpression(node: Node) {
          if (
            /^(insert|update|delete|for)$/.test(callee(node)) &&
            /^(db|tx|database|getConnection|connection)$/.test(rootName(node))
          )
            scope.report(node, `${callee(node)} is used in a query.`);
        },
      };
    },
  }),
  define({
    id: "BKM033",
    title: "Filter, sort, page and project in the database",
    why: "After the await every row is already in memory.",
    fix: "Move the filter, order, limit and projection into the statement.",
    check(scope) {
      if (!inInfrastructure(scope.place) || !/^(queries|repositories)$/.test(scope.place.folder)) return;
      const rows = new Set<string>();
      return {
        VariableDeclarator(node: Node) {
          if (
            node.init?.type === "AwaitExpression" &&
            /^(db|tx|database|getConnection|connection)$/.test(rootName(node.init.argument)) &&
            node.id.type === "Identifier"
          )
            rows.add(node.id.name);
        },
        CallExpression(node: Node) {
          if (!/^(filter|sort|toSorted|slice|reduce)$/.test(callee(node)) || node.callee.type !== "MemberExpression")
            return;
          const source = node.callee.object;
          if (
            (source.type === "AwaitExpression" &&
              /^(db|tx|database|getConnection|connection)$/.test(rootName(source.argument))) ||
            rows.has(nameOf(source))
          )
            scope.report(node, `Loaded rows go through ${callee(node)}.`);
        },
      };
    },
  }),
  define({
    id: "BKM037",
    title: "Infrastructure and platform folders follow the standard layout",
    why: "An adapter is found from its module, technology and aggregate.",
    fix: "Use infrastructure/<technology>/<aggregate>/{configurations,constants,enumerations,queries,repositories,scripts,sql} or platform/<capability>/<part>.",
    check(scope) {
      const { place } = scope;
      const leaf =
        /^(configurations|constants|enumerations|errors|queries|repositories|scripts|sql|mappers|serializers)$/;
      const bad = () => scope.report(scope.program, `'${place.path}' is outside the standard folders.`);
      if (inInfrastructure(place)) {
        const [technology, ...rest] = place.folders;
        if (!technology) return isRegistration(place) ? undefined : bad();
        if (leaf.test(technology) || /^(helpers|utils|services|common|shared|database)$/.test(technology)) return bad();
        if (rest.length === 0 || /^migrations/.test(rest[0]!)) return;
        const version = rest.findIndex((folder) => /^v\d+$/.test(folder));
        if (version >= 0)
          return /^(|mappers|serializers|dtos\/(request|response))$/.test(rest.slice(version + 1).join("/"))
            ? undefined
            : bad();
        const aggregates = new Set(
          scope
            .files()
            .filter((file) => file.place.module === place.module && file.place.layer === "domain")
            .map((file) => file.place.folders[0]),
        );
        if (aggregates.has(technology))
          return scope.report(scope.program, `'${technology}' is an aggregate; the technology comes first.`);
        if (!leaf.test(rest[0]!) && !aggregates.has(rest[0]))
          return scope.report(scope.program, `'${rest[0]}' is not an aggregate of the domain.`);
        const inner = leaf.test(rest[0]!) ? rest : rest.slice(1);
        if (inner.length > 1 || (inner[0] && !leaf.test(inner[0]))) bad();
      }
      if (place.area === "platform") {
        const [capability, ...rest] = place.folders;
        if (
          !capability ||
          /^(redis|postgresql|rabbitmq|kafka|memcached|azure-blob|jwt|s3|smtp|supabase)$/.test(capability)
        )
          return bad();
        if (rest.length > 2 || (rest.length === 2 && !leaf.test(rest[1]!))) bad();
      }
    },
  }),
  define({
    id: "BKM040",
    title: "Tables are exported as <tableName>Table and live in the Postgres schema of their module",
    why: "The export always tells which table it maps, and one schema per module shows who owns a table and keeps modules out of each other's data.",
    fix: 'Name the export after the table, declare <module>Schema = snakeCase.schema("<module>") in infrastructure/postgresql/configurations/<module>.schema.ts and create every table and enum from it.',
    check(scope) {
      const { place } = scope;
      const owned = place.area === "modules";
      const schema = `${camel(place.module)}Schema`;
      const database = place.module.replaceAll("-", "_");
      return {
        CallExpression(node: Node) {
          if (!owned || typeof node.arguments[0]?.value !== "string") return;
          const name = callee(node);
          const isSchema = name === "pgSchema" || (name === "schema" && /^(snakeCase|camelCase)$/.test(receiver(node)));
          if (isSchema && node.arguments[0].value !== database)
            scope.report(node, `Schema '${node.arguments[0].value}' should be '${database}'.`);
          const isEnum = name === "pgEnum" || (name === "enum" && node.callee.type === "MemberExpression");
          if ((isTable(node) || isEnum) && receiver(node) !== schema)
            scope.report(node, `'${node.arguments[0].value}' is not created from '${schema}'.`);
        },
        VariableDeclarator(node: Node) {
          const call = unwrap(node.init);
          if (!isTable(call)) return;
          const expected = `${camel(tableOf(call))}Table`;
          if (nameOf(node.id) !== expected) scope.report(node, `'${nameOf(node.id)}' should be '${expected}'.`);
        },
      };
    },
  }),
  define({
    id: "BKM041",
    title: "Tables are named after their entity",
    why: "The table name always matches the entity.",
    fix: "Use the snake_case plural of the entity in <entity>.schema.ts.",
    check(scope) {
      if (!/\.schema$/.test(scope.place.base)) return;
      const expected = plural(scope.place.base.replace(/\.schema$/, ""), scope.settings.irregularPlurals).replaceAll(
        "-",
        "_",
      );
      return {
        CallExpression(node: Node) {
          if (isTable(node) && tableOf(node) !== expected)
            scope.report(node, `Table '${tableOf(node)}' should be '${expected}'.`);
        },
      };
    },
  }),
  define({
    id: "BKM042",
    title: "Check constraints are named ck_<table>_<description>",
    why: "A failing constraint says what it protects.",
    fix: "Rename the constraint and generate a migration.",
    check(scope) {
      if (!/\.schema$/.test(scope.place.base)) return;
      let table = "";
      walk(scope.program, (node) => {
        if (isTable(node)) table = tableOf(node);
      });
      return {
        "CallExpression[callee.name='check']"(node: Node) {
          if (!tableOf(node).toLowerCase().startsWith(`ck_${table}_`))
            scope.report(node, `Check '${tableOf(node)}' does not start with 'ck_${table}_'.`);
        },
      };
    },
  }),
  define({
    id: "BKM043",
    title: "Table schemas live in a postgresql configurations folder",
    why: "The mapping of an entity is always found in the same place.",
    fix: "Move it to infrastructure/postgresql/<aggregate>/configurations/<entity>.schema.ts, one table per file.",
    check(scope) {
      const { place } = scope;
      if (place.area === "platform") return;
      const right =
        inInfrastructure(place) &&
        place.folders[0] === "postgresql" &&
        place.folder === "configurations" &&
        /\.schema$/.test(place.base);
      const entity = place.base.replace(/\.schema$/, ".entity");
      const aggregate = scope
        .files()
        .find(
          (file) => file.place.module === place.module && file.place.layer === "domain" && file.place.base === entity,
        )?.place.folders[0];
      let count = 0;
      return {
        CallExpression(node: Node) {
          if (!isTable(node)) return;
          count += 1;
          if (!right) scope.report(node, `Table '${tableOf(node)}' is declared in '${place.path}'.`);
          else if (count > 1) scope.report(node, `Table '${tableOf(node)}' is a second table.`);
          else if (aggregate && place.folders[1] !== aggregate)
            scope.report(node, `Table '${tableOf(node)}' belongs to postgresql/${aggregate}/configurations.`);
        },
      };
    },
  }),
  define({
    id: "BKM048",
    title: "Infrastructure declares no interfaces",
    why: "Contracts belong to Application or Domain so the dependency points inward.",
    fix: "Move the interface to application/<aggregate or common>/contracts/outbound.",
    check(scope) {
      if (inInfrastructure(scope.place))
        scope.declarations
          .filter((item) => item.kind === "interface")
          .forEach((item) => scope.report(item.node, `Interface '${item.name}' is declared in infrastructure.`));
    },
  }),
  define({
    id: "BKM049",
    title: "Infrastructure data types are limited to options and provider contracts",
    why: "Data that crosses layers belongs in Application.",
    fix: "Move the type to application dtos, or to v<N>/dtos/{request,response} for a provider wire type.",
    check(scope) {
      const { place } = scope;
      if (!inInfrastructure(place) || place.folder === "configurations") return;
      if (/\/v\d+\/dtos\//.test(place.path)) {
        const provider = pascal(place.folders[0]!);
        scope.declarations
          .filter(
            (item) =>
              /^(type|interface|class)$/.test(item.kind) &&
              !(item.name.startsWith(provider) && item.name.endsWith(pascal(place.folder))),
          )
          .forEach((item) =>
            scope.report(item.node, `'${item.name}' is not named ${provider}<Name>${pascal(place.folder)}.`),
          );
        return;
      }
      scope.declarations
        .filter((item) => item.kind === "type" && item.value?.type === "TSTypeLiteral")
        .forEach((item) => scope.report(item.node, `Data type '${item.name}' is declared in infrastructure.`));
    },
  }),
  define({
    id: "BKM050",
    title: "An infrastructure type serves one module",
    why: "An adapter that reaches another module bypasses its public API.",
    fix: "Split the adapter per module, or call the other module through api/public from a handler.",
    check(scope) {
      if (!inInfrastructure(scope.place)) return;
      scope.imports
        .filter(
          (item) =>
            item.target?.area === "modules" &&
            item.target.module !== scope.place.module &&
            !(isRegistration(scope.place) && item.target.path.includes("/dtos/message/")),
        )
        .forEach((item) => scope.report(item.node, `Infrastructure uses the module '${item.target!.module}'.`));
    },
  }),
  define({
    id: "BKM055",
    title: "Raw SQL is a constant in a sql folder and takes values only as parameters",
    why: "SQL assembled from strings invites injection and spreads statements across adapters.",
    fix: "Move the statement to a constant in a sql folder and pass values as parameters.",
    check(scope) {
      if (!/^(modules|platform)$/.test(scope.place.area)) return;
      const inside = scope.place.folder === "sql";
      const statement = /^\s*(SELECT|INSERT\s+INTO|UPDATE|DELETE\s+FROM|WITH|MERGE)\s/;
      return {
        CallExpression(node: Node) {
          if (scope.text(node.callee) !== "sql.raw") return;
          const argument = node.arguments[0];
          const constant = scope.imports.some(
            (item) => item.target?.folder === "sql" && item.names.includes(rootName(argument)),
          );
          if (!inside && !constant)
            scope.report(node, "sql.raw takes something other than a constant of a sql folder.");
        },
        Literal(node: Node) {
          if (!inside && typeof node.value === "string" && statement.test(node.value))
            scope.report(node, "A SQL statement is written outside a sql folder.");
        },
        TemplateLiteral(node: Node) {
          if (!inside && statement.test(node.quasis[0].value.raw))
            scope.report(node, "A SQL statement is written outside a sql folder.");
        },
      };
    },
  }),
  define({
    id: "BKM060",
    title: "Text search goes through fuzzySearch",
    why: "A hand-written like ranks nothing, misses typos and escapes wildcards differently in every query.",
    fix: "Use fuzzySearch from platform/persistence.",
    check(scope) {
      if (!isQueryPlace(scope.place)) return;
      return {
        CallExpression(node: Node) {
          if (/^(not)?i?like$/i.test(callee(node))) scope.report(node, `${callee(node)} is used for text search.`);
        },
      };
    },
  }),
  define({
    id: "BKM061",
    title: "Every fuzzySearch column has a trigram index",
    why: "Partial matching without a gin_trgm_ops index scans the whole table.",
    fix: "Add a gin index with gin_trgm_ops for the column in its schema.",
    check(scope) {
      if (!inInfrastructure(scope.place)) return;
      return {
        CallExpression(node: Node) {
          if (callee(node) !== "fuzzySearch") return;
          walk(node, (item) => {
            if (item.type !== "MemberExpression" || !/Table$/.test(nameOf(item.object))) return;
            const column = nameOf(item.property);
            const pattern = new RegExp(`\\b${column}\\b[^\\n]*gin_trgm_ops`);
            if (
              !scope
                .files()
                .some(
                  (file) =>
                    file.place.module === scope.place.module &&
                    file.place.layer === "infrastructure" &&
                    pattern.test(file.text),
                )
            )
              scope.report(item, `Column '${column}' has no trigram index.`);
          });
        },
      };
    },
  }),
  define({
    id: "BKM062",
    title: "Column lengths come from domain constants",
    why: "A length only the database knows turns long input into a failed save instead of a validation error.",
    fix: "Use a constant from a domain constants folder and check it in the domain.",
    check(scope) {
      if (!inInfrastructure(scope.place)) return;
      return {
        "CallExpression > ObjectExpression > Property[key.name='length']"(node: Node) {
          if (!/^(varchar|char)$/.test(callee(node.parent.parent))) return;
          const source = scope.imports.find((item) => item.names.includes(rootName(node.value)));
          if (source?.target?.layer !== "domain" || source.target.folder !== "constants")
            scope.report(node, `Length ${scope.text(node.value)} is not a domain constant.`);
        },
      };
    },
  }),
  define({
    id: "BKM068",
    title: "A file implements one Query",
    why: "A query is one read model: one input, one result.",
    fix: "Split it into one file per Query, named after its read model.",
    check(scope) {
      if (isQueryPlace(scope.place))
        queries(declarations(scope.program))
          .slice(1)
          .forEach((item) => scope.report(item.node, `'${item.name}' is a second query.`));
    },
  }),
  define({
    id: "BKM078",
    title: "A query, its criteria and its parameter share one name",
    why: "The shared name leads from a handler to its query, and an input type of its own keeps two queries from being taken for each other.",
    fix: "Name the file <name>.query.ts, its factory create<Name>Query and its input <Name>Criteria in dtos/query, also for a single id, and name a parameter that takes it <name> or <name>Query. A query without input takes void.",
    check(scope) {
      const inputOf = (type: Node): Node => (type?.typeArguments ?? type?.typeParameters)?.params?.[0];
      if (isQueryPlace(scope.place) && !/projection$/.test(scope.place.base)) {
        const name = pascal(scope.place.base.replace(/\.query$/, ""));
        for (const item of queries(scope.declarations)) {
          const input = inputOf(annotation(item.value));
          const given = input ? scope.text(input) : "";
          if (item.name !== `create${name}Query`)
            scope.report(item.node, `'${item.name}' should be 'create${name}Query' in '${scope.place.file}'.`);
          else if (given !== "void" && given !== `${name}Criteria`)
            scope.report(input ?? item.node, `The input of ${item.name} is '${given}', not '${name}Criteria'.`);
        }
      }
      if (scope.place.area !== "modules") return;
      return {
        "Identifier[typeAnnotation]"(node: Node) {
          const type = node.typeAnnotation.typeAnnotation;
          if (type?.type !== "TSTypeReference" || nameOf(type.typeName) !== "Query" || !isFunction(node.parent)) return;
          const input = inputOf(type);
          const match = /^(\w+)Criteria$/.exec(input ? scope.text(input) : "");
          if (!match) return;
          const expected = match[1]!.slice(0, 1).toLowerCase() + match[1]!.slice(1);
          if (node.name !== expected && node.name !== `${expected}Query`)
            scope.report(node, `'${node.name}' takes ${match[0]} and should be '${expected}' or '${expected}Query'.`);
        },
      };
    },
  }),
  define({
    id: "BKM079",
    title: "A module implements only its own interfaces",
    why: "An interface in api/public is what a module offers: others call it and its own module implements it. When another module implements it, the two depend on each other without an import showing it.",
    fix: "Let the module that owned the interface publish a message that the other one handles, move shared logic to a module below both, or move the flow to a module above both. Contracts of the shared kernel may be implemented.",
    check(scope) {
      const { place } = scope;
      if (place.area !== "modules") return;
      const foreign = new Set(
        scope.imports
          .filter((item) => item.target?.area === "modules" && item.target.module !== place.module)
          .flatMap((item) => item.names),
      );
      if (foreign.size === 0) return;
      for (const item of scope.declarations) {
        const typed = item.kind === "const" ? item.node.id?.typeAnnotation?.typeAnnotation : undefined;
        const contract = typed?.type === "TSTypeReference" ? nameOf(typed.typeName) : contractOf(item);
        const implemented = item.kind === "function" || item.kind === "class" || typed !== undefined;
        if (implemented && foreign.has(contract))
          scope.report(item.node, `'${item.name}' implements ${contract} of another module.`);
      }
    },
  }),
];
