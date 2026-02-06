import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { AnalysisResult } from '@/types/analysis';

interface PredictionsCardProps {
  predictions: AnalysisResult['predictions'];
  datasetType?: AnalysisResult['datasetType'];
}

export function PredictionsCard({ predictions, datasetType = 'product' }: PredictionsCardProps) {
  const entityName = datasetType === 'store' ? 'Store' : 'Product';
  
  const getPerformanceIcon = (performance: string) => {
    switch (performance) {
      case 'High':
        return <TrendingUp className="w-3 h-3" />;
      case 'Low':
        return <TrendingDown className="w-3 h-3" />;
      default:
        return <Minus className="w-3 h-3" />;
    }
  };

  const getPerformanceClass = (performance: string) => {
    switch (performance) {
      case 'High':
        return 'badge-high border';
      case 'Medium':
        return 'badge-medium border';
      case 'Low':
        return 'badge-low border';
      default:
        return '';
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          {entityName} Performance Predictions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {predictions.map((product, index) => (
            <div 
              key={product.name}
              className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-sm font-mono text-muted-foreground w-6">
                  #{index + 1}
                </span>
                <div className="min-w-0">
                  <p className="font-medium truncate">{product.name}</p>
                  <p className="text-xs text-muted-foreground">
                    ${product.revenue.toLocaleString()} • {product.sales.toLocaleString()} {datasetType === 'store' ? 'transactions' : 'units'}
                  </p>
                </div>
              </div>
              
              <Badge 
                variant="outline" 
                className={`ml-2 flex items-center gap-1 ${getPerformanceClass(product.performance)}`}
              >
                {getPerformanceIcon(product.performance)}
                {product.performance}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
