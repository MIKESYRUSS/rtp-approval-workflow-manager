import { Shield } from "lucide-react";
import { useI18n } from "@/hooks/useI18n";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function ComplianceFooter() {
  const { t, language } = useI18n();

  const getMicroText = () => {
    return language === "fr" 
      ? "Paiements sécurisés, conformes."
      : "Secure, compliant payments.";
  };

  const getFullPolicy = () => {
    return language === "fr"
      ? "Toutes les demandes de paiement doivent être soumises via cette plateforme avec des documents justificatifs, une justification claire et des signatures numériques à chaque étape."
      : "All payment requests must be submitted through this platform with supporting documents, a clear justification, and digital signatures at every stage.";
  };

  const getTitle = () => {
    return language === "fr" ? "Conformité" : "Compliance";
  };

  return (
    <div className="w-full bg-gray-50 border-t border-gray-200 py-3">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center">
          <Tooltip>
            <TooltipTrigger asChild>
                <div className="flex items-center space-x-3 cursor-pointer group hover:bg-gray-100 rounded-lg px-4 py-2 transition-colors">
                  {/* Icon */}
                  <div className="flex items-center justify-center w-8 h-8 bg-green-100 rounded-full group-hover:bg-green-200 transition-colors">
                    <Shield className="w-4 h-4 text-green-600" />
                  </div>
                  
                  {/* Title and micro-text */}
                  <div className="text-center">
                    <div className="text-sm font-medium text-gray-900 mb-1">
                      {getTitle()}
                    </div>
                    <div className="text-xs text-gray-600">
                      {getMicroText()}
                    </div>
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent 
                side="top" 
                className="max-w-md p-3 text-sm bg-gray-900 text-white border-0"
              >
                <div className="font-medium mb-1">{getTitle()}</div>
                <div className="text-gray-200">
                  {getFullPolicy()}
                </div>
              </TooltipContent>
            </Tooltip>
        </div>
      </div>
    </div>
  );
}