import { camel, kebab, pascal, plural } from "../../linter/place";
import type { Draft } from "./draft";

export type Names = {
  module: string;
  M: string;
  m: string;
  root: string;
  R: string;
  r: string;
  folder: string;
  Many: string;
  many: string;
  base: string;
};

export function namesOf(moduleName: string, aggregate: string): Names {
  const module = kebab(moduleName);
  const root = kebab(aggregate);
  const folder = plural(root, {});
  return {
    module,
    M: pascal(module),
    m: camel(module),
    root,
    R: pascal(root),
    r: camel(root),
    folder,
    Many: pascal(folder),
    many: camel(folder),
    base: `modules/${module}`,
  };
}

export const entityFile = (x: Names) => `${x.base}/domain/${x.folder}/${x.root}.entity.ts`;
export const repositoryContract = (x: Names) => `${x.base}/domain/${x.folder}/${x.root}-repository.ts`;
export const errorFile = (x: Names) => `${x.base}/domain/${x.folder}/errors/${x.root}.error.ts`;
export const applicationOf = (x: Names) => `${x.base}/application/${x.folder}`;
export const postgresOf = (x: Names) => `${x.base}/infrastructure/postgresql`;
export const codeOf = (x: Names) => (x.M === x.R ? x.M : `${x.M}.${x.R}`);

export type DatabaseKit = { database: string; connection: string; columns: string };

export function databaseKit(draft: Draft): DatabaseKit | undefined {
  const files = draft.files("platform/persistence");
  const holding = (pattern: RegExp) =>
    files.find((file) => pattern.test(draft.read(file)))?.replace(/^(.*)\.ts$/, "@/$1");
  const database = holding(/export type Database\b/);
  const connection = holding(/export function getConnection\b/);
  const columns = holding(/export const entity\b/);
  return database && connection && columns ? { database, connection, columns } : undefined;
}
