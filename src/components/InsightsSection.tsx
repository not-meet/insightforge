import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Info } from 'lucide-react';
import { AIInsightsCard } from '@/components/AIInsightsCard';
import type { AnalysisResult } from '@/types/analysis';

interface InsightsSectionProps {
  result: AnalysisResult;
}

export function InsightsSection({ result }: InsightsSectionProps) {
  const highPerformers = result.products.filter(p => p.performance === 'High').length;
  const lowPerformers = result.products.filter(p => p.performance === 'Low').length;
  const upTrend = result.products.filter(p => p.trend === 'up').length;
  const downTrend = result.products.filter(p => p.trend === 'down').length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">AI Insights</h2>
        <p className="text-muted-foreground text-sm mt-1">
          AI-generated analysis and recommendations for your data
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-success">{highPerformers}</p>
                <p className="text-xs text-muted-foreground">High Performers</p>
              </div>
              <TrendingUp className="w-5 h-5 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-destructive">{lowPerformers}</p>
                <p className="text-xs text-muted-foreground">Low Performers</p>
              </div>
              <TrendingDown className="w-5 h-5 text-destructive" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-primary">{upTrend}</p>
                <p className="text-xs text-muted-foreground">Rising Trend</p>
              </div>
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-warning">{downTrend}</p>
                <p className="text-xs text-muted-foreground">Declining Trend</p>
              </div>
              <TrendingDown className="w-5 h-5 text-warning" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Column Mapping Info */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Info className="w-5 h-5" />
            Data Understanding
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium mb-2">Dataset Type</p>
            <Badge variant="outline" className="text-sm">
              {result.datasetType.charAt(0).toUpperCase() + result.datasetType.slice(1)} Data
            </Badge>
          </div>
          
          <div>
            <p className="text-sm font-medium mb-2">Detected Columns</p>
            <div className="flex flex-wrap gap-2">
              {result.columnInfo.detected.map(col => (
                <Badge key={col} variant="secondary" className="text-xs">
                  {col}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium mb-2">Column Mapping</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
              {Object.entries(result.columnInfo.mapped)
                .filter(([_, v]) => v !== null)
                .map(([key, value]) => (
                  <div key={key} className="p-2 bg-secondary/50 rounded">
                    <span className="text-muted-foreground">{key}:</span>
                    <span className="ml-1 font-medium">{value}</span>
                  </div>
                ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Generated Insights */}
      <AIInsightsCard insights={result.aiInsights} />

      {/* Additional Metrics */}
      {(result.metrics.avgTemperature || result.metrics.avgUnemployment || result.metrics.holidaySalesImpact) && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg">Economic Indicators</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {result.metrics.avgTemperature && (
                <div className="p-4 bg-secondary/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">Avg Temperature</p>
                  <p className="text-2xl font-bold">{result.metrics.avgTemperature}°F</p>
                </div>
              )}
              {result.metrics.avgUnemployment && (
                <div className="p-4 bg-secondary/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">Avg Unemployment</p>
                  <p className="text-2xl font-bold">{result.metrics.avgUnemployment}%</p>
                </div>
              )}
              {result.metrics.holidaySalesImpact && (
                <div className="p-4 bg-secondary/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">Holiday Sales Impact</p>
                  <p className={`text-2xl font-bold ${result.metrics.holidaySalesImpact > 0 ? 'text-success' : 'text-destructive'}`}>
                    {result.metrics.holidaySalesImpact > 0 ? '+' : ''}{result.metrics.holidaySalesImpact}%
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
