import React, { useState, useEffect, createContext, useContext } from 'react';

export type Language = "fr" | "en";

const translationCache: Record<string, Record<string, any>> = {};

async function loadTranslation(language: Language, namespace: string): Promise<Record<string, any>> {
  const cacheKey = `${language}-${namespace}`;
  
  if (translationCache[cacheKey]) {
    return translationCache[cacheKey];
  }

  try {
    const response = await fetch(`/locales/${language}/${namespace}.json`);
    if (!response.ok) {
      console.warn(`Failed to load translation: ${language}/${namespace}.json`);
      return {};
    }
    const translations = await response.json();
    translationCache[cacheKey] = translations;
    return translations;
  } catch (error) {
    console.error(`Error loading translation ${language}/${namespace}:`, error);
    return {};
  }
}

interface TranslationContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, namespace?: string) => string;
  isLoading: boolean;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

interface I18nProviderProps {
  children: React.ReactNode;
  defaultLanguage?: Language;
}

export function I18nProvider({ children, defaultLanguage = 'fr' }: I18nProviderProps) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('language') as Language;
    return saved && ['fr', 'en'].includes(saved) ? saved : defaultLanguage;
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const t = (key: string, namespace = 'common'): string => {
    const cacheKey = `${language}-${namespace}`;
    const translations = translationCache[cacheKey];
    
    if (!translations) {
      // Trigger async load but don't wait for it
      loadTranslation(language, namespace).then(() => {
        // Force a re-render when translations are loaded
        setLanguage(prev => prev);
      });
      return key; // Fallback to key while loading
    }

    const keys = key.split('.');
    let value: any = translations;
    
    for (const k of keys) {
      value = value?.[k];
      if (value === undefined) break;
    }
    
    return typeof value === 'string' ? value : key;
  };

  useEffect(() => {
    const preloadNamespaces = ['common', 'nav', 'dashboard', 'form', 'rtp', 'workflow', 'budget'];
    
    const preload = async () => {
      setIsLoading(true);
      await Promise.all(
        preloadNamespaces.map(ns => loadTranslation(language, ns))
      );
      setIsLoading(false);
    };

    preload();
  }, [language]);

  const contextValue: TranslationContextType = {
    language,
    setLanguage,
    t,
    isLoading
  };

  return React.createElement(
    TranslationContext.Provider,
    { value: contextValue },
    children
  );
}

export function useI18n() {
  const context = useContext(TranslationContext);
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
}

export function getTranslation(key: string, language: Language): string {
  return key;
}
