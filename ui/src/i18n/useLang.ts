import { useState, useCallback } from "react";
import { translations, type Lang, type Translations } from "./translations";

export function useLang(initial: Lang = "en") {
  const [lang, setLang] = useState<Lang>(initial);
  const t: Translations = translations[lang];
  const toggle = useCallback(
    () => setLang((l) => (l === "en" ? "es" : "en")),
    [],
  );
  return { lang, setLang, toggle, t };
}
