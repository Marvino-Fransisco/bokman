import { useContext } from "react";
import { ChartSyncContext } from "./context";

export function useChartSync() {
  return useContext(ChartSyncContext);
}
