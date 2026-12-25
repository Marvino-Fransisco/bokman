import { createContext } from "react";
import type { ChartSyncValue } from "./type";

export const ChartSyncContext = createContext<ChartSyncValue | null>(null);
