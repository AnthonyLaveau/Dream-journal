// Utilise le thème système jusqu’au premier choix de l’utilisateur, puis le mémorise.
import Storage from "expo-sqlite/kv-store";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { ThemeContext, type ThemeScheme } from "@/hooks/use-theme";

const THEME_KEY = "skia-theme";

export function SkiaThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme() === "dark" ? "dark" : "light";
  const [preference, setPreference] = useState<ThemeScheme>();
  const hasToggled = useRef(false);
  const scheme = preference ?? systemScheme;

  useEffect(() => {
    let active = true;
    Storage.getItem(THEME_KEY).then((saved) => {
      if (active && !hasToggled.current && (saved === "dark" || saved === "light")) {
        setPreference(saved);
      }
    }).catch(console.error);
    return () => { active = false; };
  }, []);

  function toggleTheme() {
    const next = scheme === "dark" ? "light" : "dark";
    hasToggled.current = true;
    setPreference(next);
    Storage.setItem(THEME_KEY, next).catch(console.error);
  }

  return <ThemeContext.Provider value={{ scheme, toggleTheme }}>{children}</ThemeContext.Provider>;
}
