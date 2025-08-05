import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ComplianceFooter } from "@/components/ComplianceFooter";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { I18nProvider } from "./lib/i18n";

// Pages
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import NewRTP from "@/pages/NewRTP";
import RtpDetails from "@/pages/RTpDetails";
import BudgetTracker from "@/pages/BudgetTracker";
import AuditTrail from "@/pages/AuditTrail";
import AdminPanel from "@/pages/AdminPanel";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect via useEffect
  }

  return <Component />;
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={() => <ProtectedRoute component={Dashboard} />} />
          <Route path="/new-rtp" component={() => <ProtectedRoute component={NewRTP} />} />
          <Route path="/rtp/:id" component={() => <ProtectedRoute component={RtpDetails} />} />
          <Route path="/budget" component={() => <ProtectedRoute component={BudgetTracker} />} />
          <Route path="/audit" component={() => <ProtectedRoute component={AuditTrail} />} />
          <Route path="/admin" component={() => <ProtectedRoute component={AdminPanel} />} />
        </>
      )}
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <I18nProvider defaultLanguage="fr">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <div className="min-h-screen flex flex-col">
            <div className="flex-1">
              <Router />
            </div>
            <ComplianceFooter />
            <LanguageSelector />
          </div>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </I18nProvider>
  );
}

export default App;
