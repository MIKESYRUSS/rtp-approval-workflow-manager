import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/useI18n";

export function LanguageSelector() {
  const { language, changeLanguage } = useI18n();

  return (
    <div className="fixed top-4 right-4 z-50">
      <div className="bg-white rounded-lg shadow-lg p-2 flex space-x-2">
        <Button
          size="sm"
          variant={language === "fr" ? "default" : "outline"}
          onClick={() => changeLanguage("fr")}
          className="px-3 py-1 text-sm font-medium"
        >
          🇫🇷 FR
        </Button>
        <Button
          size="sm"
          variant={language === "en" ? "default" : "outline"}
          onClick={() => changeLanguage("en")}
          className="px-3 py-1 text-sm font-medium"
        >
          🇬🇧 EN
        </Button>
      </div>
    </div>
  );
}
