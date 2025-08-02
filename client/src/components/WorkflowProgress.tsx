import { CheckCircle, Clock, AlertCircle, XCircle, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface WorkflowStep {
  id: string;
  stepName: string;
  stepOrder: string;
  status: "pending" | "in_progress" | "completed" | "skipped";
  completedAt?: string;
  assignedToRole?: string;
  isRejected?: boolean;
  rejectionReason?: string;
  completedBy?: { firstName?: string; lastName?: string; fullName?: string; };
}

interface WorkflowProgressProps {
  steps: WorkflowStep[];
  className?: string;
}

export function WorkflowProgress({ steps, className }: WorkflowProgressProps) {
  const sortedSteps = [...steps].sort((a, b) => 
    parseInt(a.stepOrder) - parseInt(b.stepOrder)
  );

  const getStepIcon = (step: WorkflowStep) => {
    if (step.isRejected) {
      return <XCircle className="w-5 h-5" />;
    }
    
    switch (step.status) {
      case "completed":
        return <CheckCircle className="w-5 h-5" />;
      case "in_progress":
        return <Clock className="w-5 h-5" />;
      case "pending":
        return <div className="w-5 h-5 border-2 border-gray-300 rounded-full" />;
      default:
        return <AlertCircle className="w-5 h-5" />;
    }
  };

  const getStepColor = (step: WorkflowStep) => {
    if (step.isRejected) {
      return "bg-red-500 text-white";
    }
    
    switch (step.status) {
      case "completed":
        return "bg-green-500 text-white";
      case "in_progress":
        return "bg-blue-500 text-white";
      case "pending":
        return "bg-gray-300 text-gray-500";
      default:
        return "bg-red-500 text-white";
    }
  };

  const getConnectorColor = (currentStatus: string, nextStatus?: string) => {
    if (currentStatus === "completed") {
      return "bg-green-300";
    }
    return "bg-gray-300";
  };

  return (
    <div className={cn("", className)}>
      <div className="flex items-center space-x-4 overflow-x-auto pb-4">
        {sortedSteps.map((step, index) => (
          <div key={step.id} className="flex items-center min-w-0 flex-shrink-0">
            <div className="flex flex-col items-center">
              <div className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-colors",
                getStepColor(step)
              )}>
                {getStepIcon(step)}
              </div>
              <span className="text-xs text-gray-600 text-center w-20 mb-1">
                {step.stepName}
              </span>
              <span className="text-xs text-gray-500">
                {step.isRejected ? "Rejected" :
                 step.completedAt 
                  ? new Date(step.completedAt).toLocaleDateString()
                  : step.status === "pending" ? "Pending" : "In Progress"
                }
              </span>
              {step.isRejected && step.rejectionReason && (
                <div className="mt-1 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700 max-w-xs">
                  <div className="font-medium">Rejection Reason:</div>
                  <div className="mt-1">{step.rejectionReason}</div>
                  {step.completedBy && (
                    <div className="mt-1 text-red-600">
                      <User className="w-3 h-3 inline mr-1" />
                      {step.completedBy.fullName || `${step.completedBy.firstName} ${step.completedBy.lastName}`.trim()}
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {index < sortedSteps.length - 1 && (
              <div className={cn(
                "h-px w-16 mt-6 mx-4",
                getConnectorColor(step.status, sortedSteps[index + 1]?.status)
              )} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
