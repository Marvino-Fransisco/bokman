import path from "node:path";
import { toLogical } from "./layout";

export type Area = "modules" | "shared-kernel" | "hosts" | "tests" | "root" | "other";

export type Place = {
  path: string;
  file: string;
  base: string;
  area: Area;
  areaName: string;
  module: string;
  layer: string;
  folders: string[];
  folder: string;
  isTest: boolean;
};

const AREAS = new Set(["modules", "shared-kernel", "hosts", "tests"]);

export function locate(relative: string, source = ""): Place {
  const normalized = toLogical(relative.split(path.sep).join("/"), source);
  const segments = normalized.split("/");
  const file = segments.at(-1)!;
  const base = file.replace(/\.(d\.ts|[cm]?tsx?|[cm]?js)$/, "");
  const directories = segments.slice(0, -1);
  const areaName = directories[0] ?? "";
  const area = (areaName === "" ? "root" : AREAS.has(areaName) ? areaName : "other") as Area;
  const skipped = area === "modules" ? 3 : area === "shared-kernel" ? 2 : 1;
  const folders = directories.slice(skipped);
  return {
    path: normalized,
    file,
    base,
    area,
    areaName,
    module: area === "modules" ? (directories[1] ?? "") : "",
    layer: area === "modules" ? (directories[2] ?? "") : area === "shared-kernel" ? (directories[1] ?? "") : "",
    folders,
    folder: folders.at(-1) ?? "",
    isTest: area === "tests" || /\.(test|spec)$/.test(base),
  };
}

export const pascal = (text: string) =>
  text
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((part) => part[0]!.toUpperCase() + part.slice(1))
    .join("");

export const camel = (text: string) => {
  const name = pascal(text);
  return name.slice(0, 1).toLowerCase() + name.slice(1);
};

export const kebab = (text: string) =>
  text
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[_\s.]+/g, "-")
    .toLowerCase();

export function apiPath(module: string, controller: string): string {
  const owner = kebab(module);
  const name = kebab(controller);
  if (name === owner) return `/${owner}`;
  return `/${owner}/${name.startsWith(`${owner}-`) ? name.slice(owner.length + 1) : name}`;
}

export function plural(word: string, irregular: Record<string, string>): string {
  const cut = word.lastIndexOf("-") + 1;
  const last = word.slice(cut);
  const custom = irregular[word] ?? (irregular[last] && word.slice(0, cut) + irregular[last]);
  if (custom) return custom;
  if (last === "series") return word;
  if (/[^aeiou]y$/.test(word)) return word.slice(0, -1) + "ies";
  if (/(s|x|z|ch|sh)$/.test(word)) return word + "es";
  return word + "s";
}

export const isHandlerPlace = (place: Place) =>
  place.area === "modules" && place.layer === "application" && /^(commands|queries)$/.test(place.folder);

export const dtoKind = (place: Place) => {
  const index = place.folders.indexOf("dtos");
  return index < 0 ? "" : (place.folders[index + 1] ?? "unknown");
};

export const isHttpKit = (place: Place) =>
  (place.area === "shared-kernel" && place.layer === "modules" && place.folders[0] === "http") ||
  (place.area === "hosts" && place.folders[1] === "http");
export const isRegistration = (place: Place) => /\.(registration|module-definition)$/.test(place.base);
export const isPublicApi = (place: Place) => place.layer === "api" && place.folders[0] === "public";
export const isEntity = (place: Place) => place.layer === "domain" && /\.entity$/.test(place.base);
export const isRepositoryContract = (place: Place) =>
  place.layer === "domain" && /-repository$|\.repository$/.test(place.base);
export const isOutbound = (place: Place) =>
  place.layer === "application" && place.folders.join("/").endsWith("contracts/outbound");
export const isAdapterPlace = (place: Place) =>
  place.area === "modules" &&
  place.layer === "infrastructure" &&
  !isRegistration(place) &&
  !/^(configurations|constants|enumerations|sql|scripts|migrations|mappers|serializers|request|response)$/.test(
    place.folder,
  );
