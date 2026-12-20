import { createContext } from "react";
import type { SidebarContextValue } from "./type";

export const SidebarContext = createContext<SidebarContextValue | null>(null);
