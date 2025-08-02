import { CheckCircle, Clock, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface WorkflowStep {
  id: string;
  stepName: string;
  stepOrder: string;
  status: "pending" | "in_progress" | "completed" | "skipped";
  completedAt?: string;
  assignedToRole?: string;
}

interface WorkflowProgressProps {
  steps: WorkflowStep[];
  className?: string;
}

export function WorkflowProgress({ steps, className }: WorkflowProgressProps) {
  const sortedSteps = [...steps].sort((a, b) => 
    parseInt(a.stepOrder) - parseInt(b.stepOrder)
  );

  const getStepIcon = (status: string) => {
    switch (status) {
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

  const getStepColor = (status: string) => {
    switch (status) {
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
                getStepColor(step.status)
              )}>
                {getStepIcon(step.status)}
              </div>
              <span className="text-xs text-gray-600 text-center w-20 mb-1">
                {step.stepName}
              </span>
              <span className="text-xs text-gray-500">
                {step.completedAt 
                  ? new Date(step.completedAt).toLocaleDateString()
                  : step.status === "pending" ? "Pending" : "In Progress"
                }
              </span>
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
