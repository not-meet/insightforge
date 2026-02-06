import { DollarSign, TrendingUp, ShoppingCart, Package, BarChart2, Layers, Thermometer, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { AnalysisResult } from '@/types/analysis';

interface MetricsGridProps {
  metrics: AnalysisResult['metrics'];
  datasetType?: AnalysisResult['datasetType'];
}

export function MetricsGrid({ metrics, datasetType = 'product' }: MetricsGridProps) {
  const entityName = datasetType === 'store' ? 'Stores' : 'Products';
  
  const cards = [
    {
      label: 'Total Revenue',
      value: `$${metrics.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: 'text-chart-cyan',
      bgColor: 'bg-chart-cyan/10',
    },
    {
      label: 'Total Transactions',
      value: metrics.totalSales.toLocaleString(),
      icon: ShoppingCart,
      color: 'text-chart-blue',
      bgColor: 'bg-chart-blue/10',
      suffix: datasetType === 'store' ? 'records' : 'units',
    },
    {
      label: 'Total Profit',
      value: `$${metrics.totalProfit.toLocaleString()}`,
      icon: TrendingUp,
      color: 'text-success',
      bgColor: 'bg-success/10',
      hide: metrics.totalProfit === 0,
    },
    {
      label: 'Average Value',
      value: `$${metrics.avgPrice.toFixed(2)}`,
      icon: BarChart2,
      color: 'text-chart-purple',
      bgColor: 'bg-chart-purple/10',
    },
    {
      label: `Unique ${entityName}`,
      value: metrics.uniqueProducts.toLocaleString(),
      icon: Package,
      color: 'text-chart-orange',
      bgColor: 'bg-chart-orange/10',
    },
    {
      label: 'Data Points',
      value: metrics.totalRows.toLocaleString(),
      icon: Layers,
      color: 'text-chart-pink',
      bgColor: 'bg-chart-pink/10',
      suffix: 'rows',
    },
    ...(metrics.avgTemperature ? [{
      label: 'Avg Temperature',
      value: `${metrics.avgTemperature}°F`,
      icon: Thermometer,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    }] : []),
    ...(metrics.avgUnemployment ? [{
      label: 'Avg Unemployment',
      value: `${metrics.avgUnemployment}%`,
      icon: Users,
      color: 'text-muted-foreground',
      bgColor: 'bg-secondary',
    }] : []),
  ].filter(card => !card.hide);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 stagger-children">
      {cards.map((card) => (
        <Card key={card.label} className="card-hover bg-card border-border overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2 rounded-lg ${card.bgColor}`}>
                <card.icon className={`w-4 h-4 ${card.color}`} />
              </div>
            </div>
            <div>
              <p className="text-2xl font-bold tracking-tight">{card.value}</p>
              {card.suffix && (
                <span className="text-xs text-muted-foreground ml-1">{card.suffix}</span>
              )}
              <p className="text-xs text-muted-foreground mt-1">{card.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
