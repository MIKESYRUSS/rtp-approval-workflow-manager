import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function LanguageSelector() {
  const { language, setLanguage } = useI18n();

  return (
    <div className="fixed top-4 right-4 z-50">
      <div className="bg-white rounded-lg shadow-lg p-2 flex space-x-2">
        <Button
          size="sm"
          variant={language === "fr" ? "default" : "outline"}
          onClick={() => setLanguage("fr")}
          className="px-3 py-1 text-sm font-medium"
        >
          🇫🇷 FR
        </Button>
        <Button
          size="sm"
          variant={language === "en" ? "default" : "outline"}
          onClick={() => setLanguage("en")}
          className="px-3 py-1 text-sm font-medium"
        >
          🇬🇧 EN
        </Button>
      </div>
    </div>
  );
}
