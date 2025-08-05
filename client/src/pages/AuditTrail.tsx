import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Search, Filter, Download, User, FileText, Clock } from "lucide-react";
import { Link } from "wouter";

export default function AuditTrail() {
  const { t } = useI18n();
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [rtpFilter, setRtpFilter] = useState("");

  const { data: auditLogs = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/audit-logs", { rtpId: rtpFilter || undefined }],
  });

  const filteredLogs = auditLogs.filter((log: any) => {
    const matchesSearch = searchTerm === "" || 
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.rtpId?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesAction = actionFilter === "all" || log.action === actionFilter;
    
    return matchesSearch && matchesAction;
  });

  const getActionIcon = (action: string) => {
    switch (action) {
      case "RTP_CREATED":
        return <FileText className="h-4 w-4 text-blue-500" />;
      case "WORKFLOW_STEP_UPDATED":
        return <Clock className="h-4 w-4 text-orange-500" />;
      case "FILES_UPLOADED":
        return <FileText className="h-4 w-4 text-green-500" />;
      case "STATUS_CHANGED":
        return <User className="h-4 w-4 text-purple-500" />;
      default:
        return <FileText className="h-4 w-4 text-gray-500" />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case "RTP_CREATED":
        return "bg-blue-100 text-blue-800";
      case "WORKFLOW_STEP_UPDATED":
        return "bg-orange-100 text-orange-800";
      case "FILES_UPLOADED":
        return "bg-green-100 text-green-800";
      case "STATUS_CHANGED":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatActionName = (action: string) => {
    return action.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const exportAuditLog = () => {
    // TODO: Implement PDF export of audit logs
    console.log("Exporting audit log...");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center w-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 w-full overflow-x-hidden">
      <LanguageSelector />
      
      {/* Header */}
      <div className="mobile-header bg-white border-b sticky top-0 z-10 w-full">
        <div className="mobile-container px-3 sm:px-4">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <div className="flex items-center space-x-2 sm:space-x-4 flex-1 min-w-0">
              <Link href="/">
                <Button variant="ghost" size="sm" className="mobile-button p-2 sm:px-3">
                  <ArrowLeft className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Retour au tableau de bord</span>
                </Button>
              </Link>
              <div className="min-w-0 flex-1">
                <h1 className="mobile-title text-lg sm:text-xl font-semibold text-gray-900 truncate">
                  Piste d'audit
                </h1>
                <p className="hidden sm:block text-sm text-gray-500 truncate">
                  Historique complet des actions RTP
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mobile-content mobile-container px-3 sm:px-4 py-4 sm:py-8">
        {/* Search and Filters */}
        <Card className="mobile-card mb-4 sm:mb-6">
          <CardHeader className="mobile-padding">
            <CardTitle className="mobile-title">Filtres de recherche</CardTitle>
          </CardHeader>
          <CardContent className="mobile-padding">
            <div className="mobile-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Recherche</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Rechercher dans les logs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="mobile-input pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
                <Select value={actionFilter} onValueChange={setActionFilter}>
                  <SelectTrigger className="mobile-input">
                    <SelectValue placeholder="Toutes les actions" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les actions</SelectItem>
                    <SelectItem value="RTP_CREATED">RTP Créé</SelectItem>
                    <SelectItem value="WORKFLOW_STEP_UPDATED">Étape Mise à Jour</SelectItem>
                    <SelectItem value="FILES_UPLOADED">Fichiers Téléchargés</SelectItem>
                    <SelectItem value="STATUS_CHANGED">Statut Modifié</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">RTP ID</label>
                <Input
                  placeholder="Filtrer par RTP..."
                  value={rtpFilter}
                  onChange={(e) => setRtpFilter(e.target.value)}
                  className="mobile-input"
                />
              </div>
              <div className="flex items-end">
                <Button 
                  onClick={exportAuditLog}
                  className="mobile-button w-full"
                  variant="outline"
                >
                  <Download className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Exporter</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Audit Logs */}
        <Card className="mobile-card">
          <CardHeader className="mobile-padding">
            <CardTitle className="mobile-title">Journaux d'audit</CardTitle>
            <p className="mobile-subtitle text-gray-600">
              {filteredLogs.length} entrée(s) trouvée(s)
            </p>
          </CardHeader>
          <CardContent className="mobile-padding">
            {filteredLogs.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Aucun journal d'audit trouvé</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredLogs.map((log: any) => (
                  <div key={log.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 mt-1">
                        {getActionIcon(log.action)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <Badge className={`${getActionColor(log.action)} text-xs`}>
                                {formatActionName(log.action)}
                              </Badge>
                              {log.rtpId && (
                                <Badge variant="outline" className="text-xs">
                                  RTP: {log.rtpId}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-900 mb-1">
                              {log.details || 'Aucun détail disponible'}
                            </p>
                            <div className="flex items-center space-x-4 text-xs text-gray-500">
                              <div className="flex items-center space-x-1">
                                <User className="h-3 w-3" />
                                <span>{log.userId || 'Système'}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Clock className="h-3 w-3" />
                                <span>{new Date(log.createdAt).toLocaleString('fr-FR')}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}