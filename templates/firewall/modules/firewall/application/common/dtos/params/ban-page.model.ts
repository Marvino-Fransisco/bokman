import type { BanModel } from "./ban.model";

export type BanPageModel = {
  readonly items: readonly BanModel[];
  readonly total: number;
};
