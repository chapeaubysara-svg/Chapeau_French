import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { dictionaries, type Key } from "./locales";

export type Lang = "ar" | "en" | "fr";

/** A piece of content that can be written in several languages. English is the required fallback. */
export interface L {
  en: string;
  ar?: string;
  fr?: string;
}

export const LANGS: { code: Lang; label: string }[] = [
  { code: "ar", label: "العربية" },
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
];

const STORAGE_KEY = "atelier-francais:lang";

/**
 * Default language rules (this site is for people LEARNING French, so French is never the default):
 *  1. a language the visitor chose before,
 *  2. the first Arabic or English entry in the browser's language list,
 *  3. otherwise English.
 */
export function detectLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "ar" || saved === "en" || saved === "fr") return saved;
  } catch {
    /* storage unavailable */
  }
  const prefs = typeof navigator !== "undefined" ? navigator.languages ?? [navigator.language] : [];
  for (const p of prefs) {
    const code = (p || "").toLowerCase();
    if (code.startsWith("ar")) return "ar";
    if (code.startsWith("en")) return "en";
  }
  return "en";
}

interface Ctx {
  lang: Lang;
  dir: "rtl" | "ltr";
  setLang: (l: Lang) => void;
  t: (key: Key, vars?: Record<string, string | number>) => string;
  /** Pick the right language from a multilingual content value. */
  loc: (value: L | string | undefined) => string;
  day: (iso: string) => string;
  time: (iso: string) => string;
  date: (iso: string) => string;
}

const I18nContext = createContext<Ctx | null>(null);

const LOCALES: Record<Lang, string> = { ar: "ar", en: "en", fr: "fr" };

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detectLang);
  const dir = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<Ctx>(() => {
    const dict = dictionaries[lang];
    const locale = LOCALES[lang];
    return {
      lang,
      dir,
      setLang,
      t: (key, vars) => {
        let s: string = dict[key] ?? dictionaries.en[key] ?? key;
        if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
        return s;
      },
      loc: (v) => {
        if (v === undefined) return "";
        if (typeof v === "string") return v;
        return v[lang] || v.en || v.fr || v.ar || "";
      },
      day: (iso) => new Date(iso).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" }),
      time: (iso) => new Date(iso).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }),
      date: (iso) => new Date(iso).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" }),
    };
  }, [lang, dir, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): Ctx {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}

export function LangSwitcher({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  return (
    <select
      className={"lang-switch " + className}
      aria-label={t("lang.label")}
      value={lang}
      onChange={(e) => setLang(e.target.value as Lang)}
    >
      {LANGS.map((l) => (
        <option key={l.code} value={l.code} lang={l.code}>
          {l.label}
        </option>
      ))}
    </select>
  );
}
