import { snakeCase } from "drizzle-orm/pg-core";

export const firewallSchema = snakeCase.schema("firewall");
