import { useState, useCallback } from "react";
import { getTranslation, type Language } from "@/lib/i18n";

export function useI18n() {
  const [language, setLanguage] = useState<Language>("fr");

  const t = useCallback((key: string) => {
    return getTranslation(key, language);
  }, [language]);

  const changeLanguage = useCallback((lang: Language) => {
    setLanguage(lang);
    localStorage.setItem("preferred-language", lang);
  }, []);

  // Initialize language from localStorage
  useState(() => {
    const saved = localStorage.getItem("preferred-language") as Language;
    if (saved && (saved === "fr" || saved === "en")) {
      setLanguage(saved);
    }
  });

  return {
    language,
    changeLanguage,
    t,
  };
}
