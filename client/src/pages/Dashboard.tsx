import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building, Flag, Bell, Eye, TrendingUp, DollarSign, Shield } from "lucide-react";
import { Link } from "wouter";
import winnersChapelLogo from "@assets/Winners-Chapel-Logo-scaled_1754092407056.webp";

export default function Dashboard() {
  const { t } = useI18n();
  const { user } = useAuth();
  const [selectedLevel, setSelectedLevel] = useState<string>("local");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const { data: rtps = [], isLoading } = useQuery({
    queryKey: ["/api/rtps", { level: selectedLevel, status: statusFilter !== "all" ? statusFilter : undefined, my: (user as any)?.userRole !== 'admin' ? 'true' : undefined }],
  });

  const rtpsArray = Array.isArray(rtps) ? rtps : [];

  const { data: budgetData } = useQuery({
    queryKey: ["/api/budget", selectedLevel],
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-100 text-green-800";
      case "initiated": return "bg-blue-100 text-blue-800";
      case "secretary_validation": return "bg-yellow-100 text-yellow-800";
      case "budget_confirmation": return "bg-orange-100 text-orange-800";
      case "final_approval": return "bg-purple-100 text-purple-800";
      case "rejected": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeColor = (type: string) => {
    return type === "rof" 
      ? "bg-blue-500 text-white" 
      : "bg-red-500 text-white";
  };

  const formatAmount = (amount: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EUR'
    }).format(parseFloat(amount));
  };

  const pendingRtps = rtpsArray.filter((rtp: any) => 
    !["completed", "rejected"].includes(rtp.status)
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-0 w-full overflow-x-hidden">
      <LanguageSelector />
      
      {/* Header */}
      <header className="mobile-header bg-white shadow-sm border-b border-gray-200 w-full">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="flex justify-between items-center h-14 sm:h-16">
            <div className="flex items-center space-x-2 sm:space-x-4 flex-1 min-w-0">
              <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
                <img 
                  src={winnersChapelLogo} 
                  alt="Winners Chapel" 
                  className="w-8 h-8 sm:w-10 sm:h-10 object-contain rounded-lg flex-shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <h1 className="header-title text-sm sm:text-lg font-bold text-gray-900 truncate">RTP Approval Workflow</h1>
                  <p className="text-xs text-gray-500 truncate">Winners Chapel Belgique</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
              <Button variant="ghost" size="sm" className="relative p-2">
                <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
                {pendingRtps.length > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-1 -right-1 h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center p-0 text-xs"
                  >
                    {pendingRtps.length}
                  </Badge>
                )}
              </Button>
              <div className="flex items-center space-x-1 sm:space-x-2">
                <div className="w-6 h-6 sm:w-8 sm:h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xs sm:text-sm font-medium">
                    {(user as any)?.firstName?.[0] || (user as any)?.fullName?.[0] || "U"}
                  </span>
                </div>
                <span className="hidden sm:block text-sm font-medium text-gray-900 truncate max-w-20">
                  {(user as any)?.fullName || `${(user as any)?.firstName || ''} ${(user as any)?.lastName || ''}`.trim() || 'User'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="mobile-nav bg-white border-b border-gray-200 w-full">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="flex space-x-2 sm:space-x-4 overflow-x-auto scrollbar-hide">
            <div className="py-3 px-2 border-b-2 border-primary text-primary font-medium text-xs sm:text-sm whitespace-nowrap">
              <TrendingUp className="inline mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
              Tableau de bord
            </div>
            <Link href="/new-rtp">
              <div className="py-3 px-2 text-gray-500 hover:text-primary font-medium text-xs sm:text-sm whitespace-nowrap cursor-pointer transition-colors">
                Nouveau RTP
              </div>
            </Link>
            <Link href="/budget">
              <div className="py-3 px-2 text-gray-500 hover:text-primary font-medium text-xs sm:text-sm whitespace-nowrap cursor-pointer transition-colors">
                <DollarSign className="inline mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                Budget
              </div>
            </Link>
            <Link href="/audit">
              <div className="py-3 px-2 text-gray-500 hover:text-primary font-medium text-xs sm:text-sm whitespace-nowrap cursor-pointer transition-colors">
                <Shield className="inline mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                Audit
              </div>
            </Link>
            {(user as any)?.userRole === 'admin' && (
              <Link href="/admin">
                <div className="py-3 px-2 text-gray-500 hover:text-primary font-medium text-xs sm:text-sm whitespace-nowrap cursor-pointer transition-colors">
                  <Building className="inline mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                  Admin
                </div>
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="mobile-content container mx-auto px-3 sm:px-4 py-2 w-full">
        {/* Compliance Notice */}
        <div className="mobile-card bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 w-full">
          <div className="flex items-start space-x-2 sm:space-x-3">
            <Flag className="text-blue-600 mt-1 h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <h3 className="font-medium text-blue-900 text-sm sm:text-base">Conformité et Sécurité</h3>
              <p className="text-xs sm:text-sm text-blue-800 mt-1">Signatures numériques obligatoires et traçabilité complète des approbations</p>
            </div>
          </div>
        </div>

        {/* Level Selection */}
        <div className="mobile-grid grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4 w-full">
          <Card 
            className={`mobile-card cursor-pointer transition-all hover:shadow-lg w-full ${
              selectedLevel === "local" ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setSelectedLevel("local")}
          >
            <CardContent className="p-3 sm:p-6">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="w-8 h-8 sm:w-12 sm:h-12 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                  <Building className="text-white text-sm sm:text-xl" />
                </div>
                <Badge variant="secondary" className="text-xs">LOCAL</Badge>
              </div>
              <h3 className="mobile-title text-base sm:text-xl font-semibold text-gray-900 mb-2">
                CMC Brussels (Local)
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">Approbations au niveau de l'église locale pour les dépenses courantes</p>
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="text-gray-500">En attente</span>
                <span className="font-semibold text-orange-500">
                  {rtpsArray.filter((rtp: any) => 
                    rtp.level === "local" && !["completed", "rejected"].includes(rtp.status)
                  ).length}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card 
            className={`mobile-card cursor-pointer transition-all hover:shadow-lg w-full ${
              selectedLevel === "national" ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setSelectedLevel("national")}
          >
            <CardContent className="p-3 sm:p-6">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="w-8 h-8 sm:w-12 sm:h-12 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Flag className="text-white text-sm sm:text-xl" />
                </div>
                <Badge className="bg-blue-100 text-blue-800 text-xs">NATIONAL</Badge>
              </div>
              <h3 className="mobile-title text-base sm:text-xl font-semibold text-gray-900 mb-2">
                BOT Belgium (National)
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">Approbations au niveau national par le Board of Trustees</p>
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="text-gray-500">En attente</span>
                <span className="font-semibold text-orange-500">
                  {rtpsArray.filter((rtp: any) => 
                    rtp.level === "national" && !["completed", "rejected"].includes(rtp.status)
                  ).length}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent RTPs */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>RTPs Récents</CardTitle>
              <div className="flex space-x-2">
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les types</SelectItem>
                    <SelectItem value="rof">ROF</SelectItem>
                    <SelectItem value="capex">CAPEX</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="initiated">Initiated</SelectItem>
                    <SelectItem value="secretary_validation">Validation</SelectItem>
                    <SelectItem value="budget_confirmation">Budget</SelectItem>
                    <SelectItem value="final_approval">Approval</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {rtpsArray.length === 0 ? (
              <div className="text-center py-6">
                <DollarSign className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No RTPs found</h3>
                <p className="text-gray-600 mb-4">Get started by creating your first RTP request.</p>
                <Link href="/new-rtp">
                  <Button>Nouveau RTP</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {rtpsArray
                  .filter((rtp: any) => 
                    rtp.level === selectedLevel &&
                    (typeFilter === "all" || rtp.type === typeFilter)
                  )
                  .map((rtp: any) => (
                    <div key={rtp.id} className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50">
                      <div className="flex flex-col md:flex-row md:items-center justify-between">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 md:space-x-3 mb-2">
                            <Badge className={getTypeColor(rtp.type)}>
                              {rtp.type?.toUpperCase() || 'N/A'}
                            </Badge>
                            <span className="text-sm font-medium text-gray-900">
                              {rtp.rtpNumber || 'N/A'}
                            </span>
                            <span className="text-sm text-gray-500">
                              {rtp.createdAt ? new Date(rtp.createdAt).toLocaleDateString() : 'N/A'}
                            </span>
                          </div>
                          <h4 className="font-medium text-gray-900 mb-1">
                            {rtp.description || 'No description'}
                          </h4>
                          <p className="text-sm text-gray-600 mb-2">
                            {rtp.justification || 'No justification provided'}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 md:space-x-4 text-sm">
                            <span className="text-gray-500">
                              Amount: <strong>{rtp.amount ? formatAmount(rtp.amount) : 'N/A'}</strong>
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <Badge className={getStatusColor(rtp.status)}>
                            {rtp.status.replace('_', ' ')}
                          </Badge>
                          <Link href={`/rtp/${rtp.id}`}>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))
                }
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
