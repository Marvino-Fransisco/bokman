import { CircleCheck, CircleX, Info, TriangleAlert } from "lucide-react";

export const ICONS = {
  neutral: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  destructive: CircleX,
} as const;
