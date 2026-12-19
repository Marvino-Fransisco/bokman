import type { BokmanRule } from "../../linter/define";
import { apiRules } from "./api";
import { applicationRules } from "./application";
import { domainRules } from "./domain";
import { generalRules } from "./general";
import { infrastructureRules } from "./infrastructure";

export const architectureRules: BokmanRule[] = [
  ...applicationRules,
  ...domainRules,
  ...infrastructureRules,
  ...apiRules,
  ...generalRules,
].sort((a, b) => a.id.localeCompare(b.id));
