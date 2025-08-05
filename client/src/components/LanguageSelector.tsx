import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { Globe } from "lucide-react";

export function LanguageSelector() {
  const { language, setLanguage } = useI18n();

  return (
    <>
      {/* Desktop version - positioned at bottom right */}
      <div className="hidden sm:block fixed bottom-6 right-6 z-50">
        <div className="bg-white dark:bg-gray-800 rounded-full shadow-xl border border-gray-200 dark:border-gray-700 p-1 flex items-center space-x-1 backdrop-blur-sm bg-white/90">
          <div className="flex items-center px-3 py-1">
            <Globe className="h-4 w-4 text-gray-500 mr-2" />
            <span className="text-xs text-gray-500 font-medium">Langue</span>
          </div>
          <Button
            size="sm"
            variant={language === "fr" ? "default" : "ghost"}
            onClick={() => setLanguage("fr")}
            className="h-9 px-4 text-sm font-medium rounded-full transition-all hover:scale-105 shadow-sm"
          >
            🇫🇷 Français
          </Button>
          <Button
            size="sm"
            variant={language === "en" ? "default" : "ghost"}
            onClick={() => setLanguage("en")}
            className="h-9 px-4 text-sm font-medium rounded-full transition-all hover:scale-105 shadow-sm"
          >
            🇬🇧 English
          </Button>
        </div>
      </div>

      {/* Mobile version - positioned at bottom center */}
      <div className="sm:hidden fixed bottom-2 left-1/2 transform -translate-x-1/2 z-50">
        <div className="bg-white dark:bg-gray-800 rounded-full shadow-xl border border-gray-200 dark:border-gray-700 p-1 flex items-center space-x-1 backdrop-blur-sm bg-white/95">
          <Button
            size="sm"
            variant={language === "fr" ? "default" : "ghost"}
            onClick={() => setLanguage("fr")}
            className="h-10 px-4 text-sm font-medium rounded-full transition-all active:scale-95"
          >
            🇫🇷 FR
          </Button>
          <div className="w-px h-6 bg-gray-300"></div>
          <Button
            size="sm"
            variant={language === "en" ? "default" : "ghost"}
            onClick={() => setLanguage("en")}
            className="h-10 px-4 text-sm font-medium rounded-full transition-all active:scale-95"
          >
            🇬🇧 EN
          </Button>
        </div>
      </div>
    </>
  );
}
