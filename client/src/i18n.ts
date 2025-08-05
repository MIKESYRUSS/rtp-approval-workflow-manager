import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import HttpApi from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(HttpApi)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    supportedLngs: ['fr', 'en'],
    fallbackLng: 'en',
    lng: 'fr',
    debug: true,
    ns: ['nav', 'level', 'dashboard', 'compliance', 'filter', 'common'],
    defaultNS: 'nav',
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json'
    },
    detection: {
      order: ['querystring', 'cookie', 'localStorage', 'navigator'],
      caches: ['localStorage', 'cookie']
    },
    saveMissing: true,
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;