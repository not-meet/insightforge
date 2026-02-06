import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Percent, TrendingDown, AlertTriangle, CheckCircle } from 'lucide-react';
import type { AnalysisResult, ProductAnalysis, DiscountRecommendation } from '@/types/analysis';

interface DiscountsSectionProps {
  discountRecommendations: DiscountRecommendation[];
  products: ProductAnalysis[];
  datasetType: AnalysisResult['datasetType'];
}

export function DiscountsSection({ discountRecommendations, products, datasetType }: DiscountsSectionProps) {
  const needsDiscount = products.filter(p => p.discountRecommendation.needed).length;
  const noDiscount = products.length - needsDiscount;
  const highPriority = discountRecommendations.filter(d => d.priority === 'High').length;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-destructive/20 text-destructive border-destructive/30';
      case 'Medium': return 'bg-warning/20 text-warning border-warning/30';
      case 'Low': return 'bg-primary/20 text-primary border-primary/30';
      default: return '';
    }
  };

  const entityName = datasetType === 'store' ? 'stores' : 'products';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Discount Recommendations</h2>
        <p className="text-muted-foreground text-sm mt-1">
          AI-powered discount suggestions based on performance and trend analysis
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning/10">
                <Percent className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{needsDiscount}</p>
                <p className="text-xs text-muted-foreground">Need Discount</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-destructive/10">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{highPriority}</p>
                <p className="text-xs text-muted-foreground">High Priority</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <CheckCircle className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{noDiscount}</p>
                <p className="text-xs text-muted-foreground">Healthy</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <TrendingDown className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {products.filter(p => p.trend === 'down').length}
                </p>
                <p className="text-xs text-muted-foreground">Declining Trend</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Discount Health */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg">Portfolio Health</CardTitle>
          <CardDescription>
            {Math.round((noDiscount / products.length) * 100)}% of your {entityName} are performing well
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Healthy</span>
              <span className="text-success">{noDiscount}</span>
            </div>
            <Progress value={(noDiscount / products.length) * 100} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Recommendations List */}
      {discountRecommendations.length > 0 ? (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Recommended Actions</h3>
          
          <div className="space-y-3">
            {discountRecommendations.map((rec) => (
              <Card key={rec.product} className="bg-card border-border">
                <CardContent className="p-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold">{rec.product}</h4>
                        <Badge className={getPriorityColor(rec.priority)}>
                          {rec.priority} Priority
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Current Performance: <span className="text-foreground">{rec.currentPerformance}</span>
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {rec.expectedImpact}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-warning">
                          {rec.suggestedDiscount}%
                        </div>
                        <p className="text-xs text-muted-foreground">Suggested Discount</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <Card className="bg-card border-border">
          <CardContent className="py-12 text-center">
            <CheckCircle className="w-12 h-12 text-success mx-auto mb-4" />
            <h3 className="text-lg font-semibold">No Discounts Needed</h3>
            <p className="text-muted-foreground mt-1">
              All your {entityName} are performing at healthy levels
            </p>
          </CardContent>
        </Card>
      )}

      {/* Discount Strategy Tips */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg">💡 Discount Strategy Tips</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>• <strong>High Priority:</strong> Apply discounts immediately to prevent further revenue loss</p>
          <p>• <strong>Medium Priority:</strong> Consider promotional campaigns within the next 2-4 weeks</p>
          <p>• <strong>Low Priority:</strong> Monitor performance before implementing discounts</p>
          <p>• <strong>Declining Trends:</strong> Focus on understanding the root cause before heavy discounting</p>
          <p>• <strong>Best Practice:</strong> Test discount impact on a small segment before full rollout</p>
        </CardContent>
      </Card>
    </div>
  );
}
