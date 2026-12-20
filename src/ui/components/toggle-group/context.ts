"use client";

import { createContext } from "react";
import type { ToggleVariantProps } from "../toggle";

export const ToggleGroupContext = createContext<ToggleVariantProps>({});
