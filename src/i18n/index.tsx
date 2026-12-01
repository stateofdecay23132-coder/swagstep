import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { messages, type Messages } from "./messages";
import type { Copy, Lang } from "../types";
import { readStorage, writeStorage } from "../lib/storage";
import { money } from "../lib/format";

interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  m: Messages;
  /** Resolve a bilingual field to the active language. */
  p: (copy: Copy) => string;
  fmt: (value: number) => string;
}

const LangContext = createContext<LangContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => readStorage<Lang>("lang", "en"));

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    writeStorage("lang", next);
    document.documentElement.lang = next;
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "en" ? "ru" : "en");
  }, [lang, setLang]);

  const value = useMemo<LangContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      m: messages[lang],
      p: (copy) => copy[lang],
      fmt: (value) => money(value, lang),
    }),
    [lang, setLang, toggleLang],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside LanguageProvider");
  return ctx;
}
