import { ThemeColor } from "../types";

export interface ThemeColorClasses {
  name: string;
  bgPrimary: string;
  bgPrimaryHover: string;
  bgLight: string;
  textPrimary: string;
  textDark: string;
  borderPrimary: string;
  ringPrimary: string;
  gradient: string;
}

export const THEME_COLOR_MAP: Record<ThemeColor, ThemeColorClasses> = {
  red: {
    name: "Nepal Crimson Red",
    bgPrimary: "bg-red-600",
    bgPrimaryHover: "hover:bg-red-700",
    bgLight: "bg-red-50 dark:bg-red-950/40",
    textPrimary: "text-red-600 dark:text-red-400",
    textDark: "text-red-900 dark:text-red-200",
    borderPrimary: "border-red-600 dark:border-red-500",
    ringPrimary: "ring-red-500",
    gradient: "from-red-600 to-amber-600",
  },
  crimson: {
    name: "Deep Scarlet",
    bgPrimary: "bg-rose-700",
    bgPrimaryHover: "hover:bg-rose-800",
    bgLight: "bg-rose-50 dark:bg-rose-950/40",
    textPrimary: "text-rose-700 dark:text-rose-400",
    textDark: "text-rose-900 dark:text-rose-200",
    borderPrimary: "border-rose-700 dark:border-rose-600",
    ringPrimary: "ring-rose-600",
    gradient: "from-rose-700 to-pink-600",
  },
  blue: {
    name: "Rescue Royal Blue",
    bgPrimary: "bg-blue-600",
    bgPrimaryHover: "hover:bg-blue-700",
    bgLight: "bg-blue-50 dark:bg-blue-950/40",
    textPrimary: "text-blue-600 dark:text-blue-400",
    textDark: "text-blue-900 dark:text-blue-200",
    borderPrimary: "border-blue-600 dark:border-blue-500",
    ringPrimary: "ring-blue-500",
    gradient: "from-blue-600 to-cyan-600",
  },
  emerald: {
    name: "Disaster Safety Green",
    bgPrimary: "bg-emerald-600",
    bgPrimaryHover: "hover:bg-emerald-700",
    bgLight: "bg-emerald-50 dark:bg-emerald-950/40",
    textPrimary: "text-emerald-600 dark:text-emerald-400",
    textDark: "text-emerald-900 dark:text-emerald-200",
    borderPrimary: "border-emerald-600 dark:border-emerald-500",
    ringPrimary: "ring-emerald-500",
    gradient: "from-emerald-600 to-teal-600",
  },
  amber: {
    name: "Emergency Warning Gold",
    bgPrimary: "bg-amber-600",
    bgPrimaryHover: "hover:bg-amber-700",
    bgLight: "bg-amber-50 dark:bg-amber-950/40",
    textPrimary: "text-amber-600 dark:text-amber-400",
    textDark: "text-amber-900 dark:text-amber-200",
    borderPrimary: "border-amber-600 dark:border-amber-500",
    ringPrimary: "ring-amber-500",
    gradient: "from-amber-600 to-yellow-500",
  },
  indigo: {
    name: "Command Indigo",
    bgPrimary: "bg-indigo-600",
    bgPrimaryHover: "hover:bg-indigo-700",
    bgLight: "bg-indigo-50 dark:bg-indigo-950/40",
    textPrimary: "text-indigo-600 dark:text-indigo-400",
    textDark: "text-indigo-900 dark:text-indigo-200",
    borderPrimary: "border-indigo-600 dark:border-indigo-500",
    ringPrimary: "ring-indigo-500",
    gradient: "from-indigo-600 to-purple-600",
  },
  purple: {
    name: "Tactical Purple",
    bgPrimary: "bg-purple-600",
    bgPrimaryHover: "hover:bg-purple-700",
    bgLight: "bg-purple-50 dark:bg-purple-950/40",
    textPrimary: "text-purple-600 dark:text-purple-400",
    textDark: "text-purple-900 dark:text-purple-200",
    borderPrimary: "border-purple-600 dark:border-purple-500",
    ringPrimary: "ring-purple-500",
    gradient: "from-purple-600 to-indigo-600",
  },
  slate: {
    name: "Military Tactical Slate",
    bgPrimary: "bg-slate-800",
    bgPrimaryHover: "hover:bg-slate-900",
    bgLight: "bg-slate-100 dark:bg-slate-900/60",
    textPrimary: "text-slate-800 dark:text-slate-300",
    textDark: "text-slate-950 dark:text-slate-100",
    borderPrimary: "border-slate-800 dark:border-slate-700",
    ringPrimary: "ring-slate-700",
    gradient: "from-slate-800 to-zinc-900",
  },
};

export function getThemeClasses(color?: ThemeColor): ThemeColorClasses {
  if (!color || !THEME_COLOR_MAP[color]) {
    return THEME_COLOR_MAP.red;
  }
  return THEME_COLOR_MAP[color];
}
