import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useI18n } from "@/lib/i18n";
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  Building, 
  Euro,
  ArrowLeft,
  Eye,
  PiggyBank,
  BarChart3
} from "lucide-react";
import { Link } from "wouter";

interface BudgetItem {
  id: string;
  description: string;
  justification: string;
  total: number;
  bmcApprovals: number;
  difference: number;
  category: string;
  unit: string;
}

interface BudgetCategory {
  id: string;
  name: string;
  unit: string;
  totalBudget: number;
  allocated: number;
  remaining: number;
  items: BudgetItem[];
}

interface BudgetSummary {
  totalBudget: number;
  totalAllocated: number;
  totalRemaining: number;
  categoriesCount: number;
}

export default function BudgetTracker() {
  const { t } = useI18n();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<'local' | 'national' | 'liege' | 'antwerp'>('local');
  
  // Local budget queries
  const { data: localBudgetCategories, isLoading: localCategoriesLoading } = useQuery<BudgetCategory[]>({
    queryKey: ["/api/budget/categories"],
    enabled: selectedLevel === 'local',
  });

  const { data: localBudgetSummary, isLoading: localSummaryLoading } = useQuery<BudgetSummary>({
    queryKey: ["/api/budget/summary"],
    enabled: selectedLevel === 'local',
  });

  // National budget queries
  const { data: nationalBudgetData, isLoading: nationalDataLoading } = useQuery<any>({
    queryKey: ["/api/budget/national"],
    enabled: selectedLevel === 'national',
  });

  const { data: nationalBudgetCategories, isLoading: nationalCategoriesLoading } = useQuery<BudgetCategory[]>({
    queryKey: ["/api/budget/national/categories"],
    enabled: selectedLevel === 'national',
  });

  const { data: nationalBudgetSummary, isLoading: nationalSummaryLoading } = useQuery<BudgetSummary>({
    queryKey: ["/api/budget/national/summary"],
    enabled: selectedLevel === 'national',
  });

  // Station budget queries (Liège, Antwerp) - with proper endpoint calls
  const { data: liegeData, isLoading: liegeLoading } = useQuery<any>({
    queryKey: ["/api/budget/station/liege"],
    enabled: selectedLevel === 'liege',
  });

  const { data: antwerpData, isLoading: antwerpLoading } = useQuery<any>({
    queryKey: ["/api/budget/station/antwerp"], 
    enabled: selectedLevel === 'antwerp',
  });

  const { data: categoryDetails } = useQuery<BudgetCategory>({
    queryKey: ["/api/budget/category", selectedCategory],
    enabled: !!selectedCategory && selectedLevel === 'local',
  });

  // Combine data based on selected level
  const budgetCategories = selectedLevel === 'local' ? localBudgetCategories : 
                          selectedLevel === 'national' ? nationalBudgetCategories :
                          selectedLevel === 'liege' ? liegeData?.categories :
                          selectedLevel === 'antwerp' ? antwerpData?.categories : [];
  
  const budgetSummary = selectedLevel === 'local' ? localBudgetSummary : 
                       selectedLevel === 'national' ? nationalBudgetSummary :
                       selectedLevel === 'liege' ? liegeData?.summary :
                       selectedLevel === 'antwerp' ? antwerpData?.summary : null;

  const isLoading = selectedLevel === 'local' ? (localCategoriesLoading || localSummaryLoading) : 
                   selectedLevel === 'national' ? (nationalCategoriesLoading || nationalSummaryLoading || nationalDataLoading) :
                   selectedLevel === 'liege' ? liegeLoading :
                   selectedLevel === 'antwerp' ? antwerpLoading : false;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-BE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const getUsagePercentage = (allocated: number, total: number) => {
    return total > 0 ? (allocated / total) * 100 : 0;
  };

  const getStatusColor = (difference: number) => {
    if (difference > 0) return "text-red-600";
    if (difference < 0) return "text-green-600";
    return "text-gray-600";
  };

  const getStatusIcon = (difference: number) => {
    if (difference > 0) return <TrendingUp className="h-4 w-4 text-red-600" />;
    if (difference < 0) return <TrendingDown className="h-4 w-4 text-green-600" />;
    return <AlertCircle className="h-4 w-4 text-gray-600" />;
  };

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
                  <span className="hidden sm:inline">Retour</span>
                </Button>
              </Link>
              <div className="min-w-0 flex-1">
                <h1 className="mobile-title text-lg sm:text-xl font-semibold text-gray-900 truncate">
                  Suivi budgétaire
                </h1>
                <p className="hidden sm:block text-sm text-gray-500 truncate">
                  {selectedLevel === 'local' && '2025 Brussels ROF Budget - Winners Chapel Belgium'}
                  {selectedLevel === 'national' && '2025 National ROF Budget - BOT Belgium'}
                  {selectedLevel === 'liege' && '2025 Liège ROF Budget - Winners Chapel Liège'}
                  {selectedLevel === 'antwerp' && '2025 Antwerp ROF Budget - Winners Chapel Antwerp'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Level Selection Tabs */}
      <div className="mobile-container px-3 sm:px-4 py-2">
        <div className="flex flex-wrap gap-1 bg-gray-100 rounded-lg p-1">
          <button 
            onClick={() => setSelectedLevel('local')}
            className={`flex-1 min-w-[120px] py-2 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors ${
              selectedLevel === 'local' 
                ? 'bg-white text-primary shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Brussels
          </button>
          <button 
            onClick={() => setSelectedLevel('national')}
            className={`flex-1 min-w-[120px] py-2 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors ${
              selectedLevel === 'national' 
                ? 'bg-white text-primary shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            National
          </button>
          <button 
            onClick={() => setSelectedLevel('liege')}
            className={`flex-1 min-w-[120px] py-2 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors ${
              selectedLevel === 'liege' 
                ? 'bg-white text-primary shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Liège
          </button>
          <button 
            onClick={() => setSelectedLevel('antwerp')}
            className={`flex-1 min-w-[120px] py-2 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors ${
              selectedLevel === 'antwerp' 
                ? 'bg-white text-primary shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Antwerp
          </button>
        </div>
      </div>

      <div className="mobile-container px-3 sm:px-4 py-4 sm:py-8">
        {/* Budget Summary Cards */}
        <div className="mobile-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Budget</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(budgetSummary?.totalBudget || 0)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Euro className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Allocated</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(budgetSummary?.totalAllocated || 0)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Remaining</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {formatCurrency(budgetSummary?.totalRemaining || 0)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <PiggyBank className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Categories</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {budgetSummary?.categoriesCount || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <BarChart3 className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="details">Detailed View</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Budget Categories Grid */}
            <div className="mobile-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {budgetCategories?.map((category: BudgetCategory) => {
                const usagePercentage = getUsagePercentage(category.allocated, category.totalBudget);
                const difference = category.totalBudget - category.allocated;
                
                return (
                  <Card key={category.id} className="mobile-card hover:shadow-lg transition-shadow">
                    <CardHeader className="mobile-padding pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 min-w-0">
                          <Building className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                          <CardTitle className="mobile-text text-xs sm:text-sm font-medium truncate">
                            {category.name}
                          </CardTitle>
                        </div>
                        {selectedLevel === 'local' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedCategory(category.id)}
                            className="flex-shrink-0"
                          >
                            <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="mobile-padding space-y-3 sm:space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs sm:text-sm">
                          <span className="text-gray-600">Budget Total</span>
                          <span className="font-medium">
                            {formatCurrency(category.totalBudget)}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs sm:text-sm">
                          <span className="text-gray-600">Alloué</span>
                          <span className="font-medium text-green-600">
                            {formatCurrency(category.allocated || 0)}
                          </span>
                        </div>
                        <Progress 
                          value={usagePercentage} 
                          className="h-1.5 sm:h-2"
                        />
                        <div className="flex justify-between items-center text-xs sm:text-sm">
                          <span className="text-gray-600">
                            {usagePercentage.toFixed(1)}% utilisé
                          </span>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(difference)}
                            <span className={getStatusColor(difference)}>
                              {formatCurrency(Math.abs(difference))}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-1">
                        <Badge variant="secondary" className="text-xs">
                          {category.items?.length || 0} items
                        </Badge>
                        {selectedLevel !== 'local' && (
                          <Badge variant="outline" className="text-xs">
                            {selectedLevel === 'national' && 'BOT'}
                            {selectedLevel === 'liege' && 'Liège'}
                            {selectedLevel === 'antwerp' && 'Antwerp'}
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="details" className="space-y-6">
            {selectedCategory && categoryDetails ? (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{categoryDetails.name} - Detailed Budget</CardTitle>
                    <Button
                      variant="outline"
                      onClick={() => setSelectedCategory(null)}
                    >
                      Close Details
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {categoryDetails.items.map((item) => (
                      <div key={item.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium">{item.description}</h4>
                          <div className="text-right">
                            <div className="font-bold">{formatCurrency(item.total)}</div>
                            <div className="text-sm text-gray-600">
                              BMC: {formatCurrency(item.bmcApprovals)}
                            </div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{item.justification}</p>
                        <div className="flex items-center justify-between">
                          <Badge variant="outline">{item.category}</Badge>
                          <div className={`flex items-center space-x-1 ${getStatusColor(item.difference)}`}>
                            {getStatusIcon(item.difference)}
                            <span className="text-sm font-medium">
                              {item.difference > 0 ? '+' : ''}{formatCurrency(item.difference)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Select a Category
                  </h3>
                  <p className="text-gray-600">
                    Choose a budget category from the overview tab to view detailed information.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}