// Couleurs courantes et commande de changement de thème.
import { createContext, useContext } from "react";

import { Colors } from "@/constants/theme";

export type ThemeScheme = keyof typeof Colors;

export const ThemeContext = createContext<{
  scheme: ThemeScheme;
  toggleTheme: () => void;
}>({ scheme: "light", toggleTheme: () => {} });

export function useTheme() {
  const { scheme, toggleTheme } = useContext(ThemeContext);
  return { ...Colors[scheme], scheme, toggleTheme };
}
