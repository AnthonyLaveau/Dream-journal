// Utilise le thème système jusqu’au premier choix de l’utilisateur, puis le mémorise.
import Storage from "expo-sqlite/kv-store";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { ThemeContext, type ThemeScheme } from "@/hooks/use-theme";

const THEME_KEY = "journal.theme";

async function loadThemePreference(): Promise<string | null> {
  const saved = await Storage.getItem(THEME_KEY);
  if (saved !== null) return saved;

  // Les anciennes versions utilisaient une clé de thème avec le suffixe « -theme ».
  const previousKeys = (await Storage.getAllKeys()).filter((key) => key.endsWith("-theme"));
  return previousKeys.length === 1 ? Storage.getItem(previousKeys[0]) : null;
}

export function JournalThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme() === "dark" ? "dark" : "light";
  const [preference, setPreference] = useState<ThemeScheme>();
  const hasToggled = useRef(false);
  const scheme = preference ?? systemScheme;

  useEffect(() => {
    let active = true;
    loadThemePreference().then((saved) => {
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
