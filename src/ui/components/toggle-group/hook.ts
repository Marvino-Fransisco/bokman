"use client";

import { useContext } from "react";
import type { ToggleVariantProps } from "../toggle";
import { ToggleGroupContext } from "./context";

export function useToggleGroup(): ToggleVariantProps {
  return useContext(ToggleGroupContext);
}
