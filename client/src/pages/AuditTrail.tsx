import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useI18n } from "@/hooks/useI18n";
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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <LanguageSelector />
      
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{t("nav.audit")}</h1>
                <p className="text-sm text-gray-600">Complete audit trail of all RTP activities</p>
              </div>
            </div>
            <Button onClick={exportAuditLog} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Filter className="h-5 w-5" />
              <span>Filters</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search activities..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="RTP_CREATED">RTP Created</SelectItem>
                  <SelectItem value="WORKFLOW_STEP_UPDATED">Workflow Updated</SelectItem>
                  <SelectItem value="FILES_UPLOADED">Files Uploaded</SelectItem>
                  <SelectItem value="STATUS_CHANGED">Status Changed</SelectItem>
                </SelectContent>
              </Select>

              <Input
                placeholder="Filter by RTP ID..."
                value={rtpFilter}
                onChange={(e) => setRtpFilter(e.target.value)}
              />

              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("");
                  setActionFilter("all");
                  setRtpFilter("");
                }}
              >
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Audit Trail */}
        <Card>
          <CardHeader>
            <CardTitle>Audit Trail ({filteredLogs.length} activities)</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredLogs.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Activities Found</h3>
                <p className="text-gray-600">
                  {searchTerm || actionFilter !== "all" || rtpFilter
                    ? "No activities match your current filters."
                    : "No audit activities recorded yet."
                  }
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredLogs.map((log: any) => (
                  <div
                    key={log.id}
                    className="flex items-start space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex-shrink-0 mt-1">
                      {getActionIcon(log.action)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-2">
                        <Badge className={getActionColor(log.action)}>
                          {formatActionName(log.action)}
                        </Badge>
                        
                        {log.rtpId && (
                          <Link href={`/rtp/${log.rtpId}`}>
                            <Badge variant="outline" className="hover:bg-blue-50 cursor-pointer">
                              {log.rtpId}
                            </Badge>
                          </Link>
                        )}
                        
                        <span className="text-sm text-gray-500">
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </div>
                      
                      {log.details && (
                        <p className="text-sm text-gray-700 mb-2">{log.details}</p>
                      )}
                      
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <User className="h-3 w-3" />
                          <span>User ID: {log.userId}</span>
                        </div>
                        
                        {log.ipAddress && (
                          <div className="flex items-center space-x-1">
                            <span>IP: {log.ipAddress}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Audit Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600 mb-2">
                {auditLogs.filter((log: any) => log.action === "RTP_CREATED").length}
              </div>
              <div className="text-sm text-gray-600">RTPs Created</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-600 mb-2">
                {auditLogs.filter((log: any) => log.action === "WORKFLOW_STEP_UPDATED").length}
              </div>
              <div className="text-sm text-gray-600">Workflow Updates</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600 mb-2">
                {auditLogs.filter((log: any) => log.action === "FILES_UPLOADED").length}
              </div>
              <div className="text-sm text-gray-600">File Uploads</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-600 mb-2">
                {new Set(auditLogs.map((log: any) => log.userId)).size}
              </div>
              <div className="text-sm text-gray-600">Active Users</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
