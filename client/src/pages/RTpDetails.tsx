import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { useState } from "react";
import { LanguageSelector } from "@/components/LanguageSelector";
import { WorkflowProgress } from "@/components/WorkflowProgress";
import { SignatureCanvas } from "@/components/SignatureCanvas";
import { useI18n } from "@/hooks/useI18n";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Download, FileText, Clock, CheckCircle, User } from "lucide-react";
import { Link } from "wouter";

export default function RtpDetails() {
  const { id } = useParams();
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [signature, setSignature] = useState<string>("");
  const [comments, setComments] = useState<string>("");
  const [rejectionReason, setRejectionReason] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);

  const { data: rtp, isLoading } = useQuery<any>({
    queryKey: ["/api/rtps", id],
    enabled: !!id,
  });

  const updateWorkflowMutation = useMutation({
    mutationFn: async ({ stepId, data }: { stepId: string; data: any }) => {
      const response = await apiRequest("PUT", `/api/workflow-steps/${stepId}`, data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t("common.success"),
        description: "Workflow step updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/rtps", id] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      
      toast({
        title: t("common.error"),
        description: "Failed to update workflow step",
        variant: "destructive",
      });
    },
  });

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast({
        title: t("common.error"),
        description: t("workflow.rejection_required"),
        variant: "destructive",
      });
      return;
    }

    if (!signature) {
      toast({
        title: t("common.error"),
        description: "Digital signature is required",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const currentStep = rtp?.workflowSteps?.find((step: any) => step.status === "in_progress");
      
      if (currentStep) {
        await updateWorkflowMutation.mutateAsync({
          stepId: currentStep.id,
          data: {
            signature,
            comments,
            rejectionReason,
            isRejected: true,
            status: "completed"
          }
        });
        
        // Update RTP status to rejected
        await apiRequest("PUT", `/api/rtps/${id}`, { status: "rejected" });
      }
    } catch (error) {
      console.error("Error rejecting RTP:", error);
    } finally {
      setIsProcessing(false);
      setShowRejectForm(false);
    }
  };

  const handleApprove = async () => {
    if (!signature) {
      toast({
        title: t("common.error"),
        description: "Digital signature is required",
        variant: "destructive",
      });
      return;
    }

    const currentStep = rtp?.workflowSteps?.find((step: any) => step.status === "in_progress");
    if (!currentStep) {
      toast({
        title: t("common.error"),
        description: "No active workflow step found",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      await updateWorkflowMutation.mutateAsync({
        stepId: currentStep.id,
        data: {
          status: "completed",
          signature,
          comments,
        },
      });
    } finally {
      setIsProcessing(false);
    }
  };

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

  if (!rtp) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">RTP Not Found</h2>
          <p className="text-gray-600 mb-4">The requested RTP could not be found.</p>
          <Link href="/">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const currentStep = rtp.workflowSteps?.find((step: any) => step.status === "in_progress");
  const canApprove = currentStep && !["completed", "rejected"].includes(rtp.status);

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
                <div className="flex items-center space-x-3 mb-2">
                  <h1 className="text-2xl font-bold text-gray-900">{rtp.rtpNumber}</h1>
                  <Badge className={getTypeColor(rtp.type)}>
                    {rtp.type.toUpperCase()}
                  </Badge>
                  <Badge className={getStatusColor(rtp.status)}>
                    {rtp.status.replace('_', ' ')}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600">
                  {formatAmount(rtp.amount)} • Created {new Date(rtp.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* RTP Details */}
        <Card>
          <CardHeader>
            <CardTitle>RTP Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Description</h4>
              <p className="text-gray-700">{rtp.description}</p>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Justification</h4>
              <p className="text-gray-700">{rtp.justification}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-1">Amount</h4>
                <p className="text-2xl font-bold text-primary">{formatAmount(rtp.amount)}</p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-1">Budget Category</h4>
                <p className="text-gray-700 capitalize">{rtp.budgetCategory}</p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-1">Level</h4>
                <p className="text-gray-700 capitalize">{rtp.level}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Workflow Progress */}
        <Card>
          <CardHeader>
            <CardTitle>{t("workflow.progress")}</CardTitle>
          </CardHeader>
          <CardContent>
            <WorkflowProgress steps={rtp.workflowSteps || []} />
          </CardContent>
        </Card>

        {/* Current Action Required */}
        {canApprove && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-yellow-600" />
                <span>{t("workflow.action_required")}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800">
                  {currentStep?.stepName} - Digital signature required to proceed.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comments (Optional)
                </label>
                <Textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Add any comments about this approval..."
                  className="h-20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Digital Signature *
                </label>
                <SignatureCanvas
                  onSignatureChange={setSignature}
                  width={400}
                  height={120}
                  disabled={isProcessing}
                />
              </div>

              {/* Rejection Form */}
              {showRejectForm && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-red-700 mb-2">
                      {t("workflow.rejection_reason")} *
                    </label>
                    <Textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder={t("workflow.rejection_reason")}
                      className="h-20 border-red-200 focus:border-red-300"
                    />
                  </div>
                  
                  <div className="flex space-x-3">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowRejectForm(false);
                        setRejectionReason("");
                      }}
                      disabled={isProcessing}
                      className="flex-1"
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={handleReject}
                      disabled={isProcessing || !rejectionReason.trim() || !signature}
                      className="flex-1"
                    >
                      {isProcessing ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Rejecting...
                        </>
                      ) : (
                        t("workflow.confirm_rejection")
                      )}
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex space-x-3">
                {!showRejectForm && (
                  <Button
                    variant="destructive"
                    onClick={() => setShowRejectForm(true)}
                    disabled={isProcessing}
                    className="flex-1"
                  >
                    {t("workflow.reject_rtp")}
                  </Button>
                )}
                
                <Button
                  onClick={handleApprove}
                  disabled={isProcessing || !signature || showRejectForm}
                  className="flex-1"
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Approve & Sign
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Attachments */}
        {rtp.attachments && rtp.attachments.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Attachments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {rtp.attachments.map((attachment: any) => (
                  <div key={attachment.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <FileText className="h-5 w-5 text-gray-400" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {attachment.originalName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {attachment.fileSize} bytes • Uploaded {new Date(attachment.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
