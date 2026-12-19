import type { BanResponse } from "./ban.response";

export type ListBansResponse = {
  readonly items: readonly BanResponse[];
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
};
