import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useI18n } from "@/lib/i18n";
import { Church, Shield, FileText, Users } from "lucide-react";
import winnersChapelLogo from "@assets/Winners-Chapel-Logo-scaled_1754092407056.webp";

export default function Landing() {
  const { t } = useI18n();

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <LanguageSelector />
      
      <div className="container mx-auto px-4 py-8 md:py-16 mobile-content">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <img 
              src={winnersChapelLogo} 
              alt="Winners Chapel" 
              className="w-16 h-16 md:w-20 md:h-20 object-contain rounded-lg"
            />
          </div>
          
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-neutral mb-4">
            RTP Approval Workflow Manager
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Système de gestion des workflows d'approbation RTP pour Winners Chapel Belgique
          </p>
          
          <Button 
            onClick={handleLogin}
            size="lg"
            className="px-8 py-3 text-lg mobile-button"
          >
            <Users className="mr-2 h-5 w-5" />
            Sign In to Continue
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto mobile-grid">
          <Card className="text-center p-6 hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Shield className="text-primary text-xl" />
              </div>
              <h3 className="text-lg font-semibold mb-2">
                Conformité et Sécurité
              </h3>
              <p className="text-gray-600 text-sm">
                Signatures numériques obligatoires et traçabilité complète des approbations
              </p>
            </CardContent>
          </Card>

          <Card className="text-center p-6 hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <FileText className="text-secondary text-xl" />
              </div>
              <h3 className="text-lg font-semibold mb-2">
                Digital Workflow
              </h3>
              <p className="text-gray-600 text-sm">
                Complete digital approval process with signatures at every step
              </p>
            </CardContent>
          </Card>

          <Card className="text-center p-6 hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="text-accent text-xl" />
              </div>
              <h3 className="text-lg font-semibold mb-2">
                Multi-Level Approval
              </h3>
              <p className="text-gray-600 text-sm">
                Local and national approval processes for different expenditure types
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-16 text-center">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-4xl mx-auto">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">
              {t("compliance.title")}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="text-blue-800">
                <strong>🇫🇷 Français:</strong><br />
                {t("compliance.message")}
              </div>
              <div className="text-blue-800">
                <strong>🇬🇧 English:</strong><br />
                All payment requests must be submitted through this platform with supporting documents, a clear justification, and digital signatures at every stage.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
