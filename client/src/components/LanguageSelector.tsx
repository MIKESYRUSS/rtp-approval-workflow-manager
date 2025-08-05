import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { Globe } from "lucide-react";
import { useTranslation } from "react-i18next";

export function LanguageSelector() {
  const { language, setLanguage } = useI18n();
  const { t } = useTranslation('common');

  return (
    <>
      {/* Desktop version - positioned at bottom right */}
      <div className="hidden sm:block fixed bottom-4 right-4 z-50">
        <div className="bg-white dark:bg-gray-800 rounded-full shadow-lg border border-gray-200 dark:border-gray-700 px-1 py-0.5 flex items-center space-x-0.5 backdrop-blur-sm bg-white/90 scale-75">
          <Button
            size="sm"
            variant={language === "fr" ? "default" : "ghost"}
            onClick={() => setLanguage("fr")}
            className="h-6 px-2 text-xs font-medium rounded-full transition-all hover:scale-105"
            title={t('languages.french')}
          >
            🇫🇷 {t('languages.french')}
          </Button>
          <Button
            size="sm"
            variant={language === "en" ? "default" : "ghost"}
            onClick={() => setLanguage("en")}
            className="h-6 px-2 text-xs font-medium rounded-full transition-all hover:scale-105"
            title={t('languages.english')}
          >
            🇬🇧 {t('languages.english')}
          </Button>
        </div>
      </div>

      {/* Mobile version - positioned at bottom center */}
      <div className="sm:hidden fixed bottom-1 left-1/2 transform -translate-x-1/2 z-50">
        <div className="bg-white dark:bg-gray-800 rounded-full shadow-lg border border-gray-200 dark:border-gray-700 px-1 py-0.5 flex items-center space-x-0.5 backdrop-blur-sm bg-white/95 scale-75">
          <Button
            size="sm"
            variant={language === "fr" ? "default" : "ghost"}
            onClick={() => setLanguage("fr")}
            className="h-7 px-2 text-xs font-medium rounded-full transition-all active:scale-95"
            title={t('languages.french')}
          >
            🇫🇷 {language === "fr" ? t('languages.french') : "FR"}
          </Button>
          <div className="w-px h-4 bg-gray-300"></div>
          <Button
            size="sm"
            variant={language === "en" ? "default" : "ghost"}
            onClick={() => setLanguage("en")}
            className="h-7 px-2 text-xs font-medium rounded-full transition-all active:scale-95"
            title={t('languages.english')}
          >
            🇬🇧 {language === "en" ? t('languages.english') : "EN"}
          </Button>
        </div>
      </div>
    </>
  );
}
