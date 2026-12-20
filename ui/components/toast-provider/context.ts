"use client";

import { createContext } from "react";
import type { ToastApi } from "./type";

export const ToastContext = createContext<ToastApi | null>(null);
