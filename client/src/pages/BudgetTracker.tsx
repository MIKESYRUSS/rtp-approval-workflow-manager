import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useI18n } from "@/hooks/useI18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Euro, TrendingUp, PiggyBank } from "lucide-react";
import { Link } from "wouter";

export default function BudgetTracker() {
  const { t } = useI18n();
  const [selectedLevel, setSelectedLevel] = useState<string>("local");

  const { data: budgetCategories = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/budget", selectedLevel],
  });

  const formatAmount = (amount: string | number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EUR'
    }).format(typeof amount === 'string' ? parseFloat(amount) : amount);
  };

  const calculateTotals = () => {
    const totalBudget = budgetCategories.reduce((sum: number, cat: any) => sum + parseFloat(cat.totalBudget), 0);
    const totalAllocated = budgetCategories.reduce((sum: number, cat: any) => sum + parseFloat(cat.allocatedAmount), 0);
    const remaining = totalBudget - totalAllocated;
    const allocatedPercentage = totalBudget > 0 ? (totalAllocated / totalBudget) * 100 : 0;

    return {
      totalBudget,
      totalAllocated,
      remaining,
      allocatedPercentage
    };
  };

  const totals = calculateTotals();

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
                <h1 className="text-2xl font-bold text-gray-900">{t("nav.budget")}</h1>
                <p className="text-sm text-gray-600">Track budget allocation and spending across categories</p>
              </div>
            </div>
            <Select value={selectedLevel} onValueChange={setSelectedLevel}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="local">CMC Brussels (Local)</SelectItem>
                <SelectItem value="national">BOT Belgium (National)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Budget Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{t("budget.total_budget")}</h3>
                <Euro className="text-primary text-xl" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {formatAmount(totals.totalBudget)}
              </div>
              <div className="text-sm text-gray-500">{t("budget.annual_allocation")}</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{t("budget.allocated")}</h3>
                <TrendingUp className="text-orange-500 text-xl" />
              </div>
              <div className="text-3xl font-bold text-orange-500 mb-2">
                {formatAmount(totals.totalAllocated)}
              </div>
              <div className="text-sm text-gray-500">
                {totals.allocatedPercentage.toFixed(1)}% {t("budget.of_budget")}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{t("budget.remaining")}</h3>
                <PiggyBank className="text-green-500 text-xl" />
              </div>
              <div className="text-3xl font-bold text-green-500 mb-2">
                {formatAmount(totals.remaining)}
              </div>
              <div className="text-sm text-gray-500">
                {(100 - totals.allocatedPercentage).toFixed(1)}% {t("budget.available")}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Budget by Category */}
        <Card>
          <CardHeader>
            <CardTitle>{t("budget.by_category")}</CardTitle>
          </CardHeader>
          <CardContent>
            {budgetCategories.length === 0 ? (
              <div className="text-center py-12">
                <Euro className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Budget Categories</h3>
                <p className="text-gray-600">No budget categories found for the selected level.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {budgetCategories.map((category: any) => {
                  const used = parseFloat(category.allocatedAmount);
                  const total = parseFloat(category.totalBudget);
                  const percentage = total > 0 ? (used / total) * 100 : 0;
                  const remaining = total - used;

                  return (
                    <div key={category.id} className="space-y-3">
                      <div className="flex justify-between items-center">
                        <h4 className="text-lg font-medium text-gray-900 capitalize">
                          {category.name}
                        </h4>
                        <div className="text-right">
                          <div className="text-sm font-medium text-gray-900">
                            {formatAmount(used)} / {formatAmount(total)}
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatAmount(remaining)} remaining
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Progress value={percentage} className="h-3" />
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>{percentage.toFixed(1)}% used</span>
                          <span className={
                            percentage > 90 
                              ? "text-red-500 font-medium" 
                              : percentage > 75 
                                ? "text-orange-500" 
                                : "text-green-500"
                          }>
                            {percentage > 90 
                              ? "⚠️ High usage" 
                              : percentage > 75 
                                ? "⚡ Moderate usage" 
                                : "✅ Good availability"
                            }
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Budget Health Summary */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Budget Health Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600 mb-2">
                  {budgetCategories.filter((cat: any) => {
                    const percentage = (parseFloat(cat.allocatedAmount) / parseFloat(cat.totalBudget)) * 100;
                    return percentage <= 75;
                  }).length}
                </div>
                <div className="text-sm text-green-700">Categories within budget</div>
              </div>
              
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600 mb-2">
                  {budgetCategories.filter((cat: any) => {
                    const percentage = (parseFloat(cat.allocatedAmount) / parseFloat(cat.totalBudget)) * 100;
                    return percentage > 75 && percentage <= 90;
                  }).length}
                </div>
                <div className="text-sm text-orange-700">Categories at moderate usage</div>
              </div>
              
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600 mb-2">
                  {budgetCategories.filter((cat: any) => {
                    const percentage = (parseFloat(cat.allocatedAmount) / parseFloat(cat.totalBudget)) * 100;
                    return percentage > 90;
                  }).length}
                </div>
                <div className="text-sm text-red-700">Categories at high usage</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
