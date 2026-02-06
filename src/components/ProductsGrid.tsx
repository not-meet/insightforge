import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TrendingUp, TrendingDown, Minus, Search, ArrowUpDown } from 'lucide-react';
import type { AnalysisResult, ProductAnalysis } from '@/types/analysis';

interface ProductsGridProps {
  products: ProductAnalysis[];
  datasetType: AnalysisResult['datasetType'];
}

export function ProductsGrid({ products, datasetType }: ProductsGridProps) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'score' | 'revenue' | 'sales'>('score');
  const [filterPerformance, setFilterPerformance] = useState<'all' | 'High' | 'Medium' | 'Low'>('all');

  const filteredProducts = products
    .filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = filterPerformance === 'all' || p.performance === filterPerformance;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (sortBy === 'score') return b.score - a.score;
      if (sortBy === 'revenue') return b.totalRevenue - a.totalRevenue;
      return b.totalSales - a.totalSales;
    });

  const getTrendIcon = (trend: string) => {
    if (trend === 'up') return <TrendingUp className="w-4 h-4 text-success" />;
    if (trend === 'down') return <TrendingDown className="w-4 h-4 text-destructive" />;
    return <Minus className="w-4 h-4 text-muted-foreground" />;
  };

  const getPerformanceBadge = (performance: string) => {
    const variants: Record<string, string> = {
      High: 'bg-success/20 text-success border-success/30',
      Medium: 'bg-warning/20 text-warning border-warning/30',
      Low: 'bg-destructive/20 text-destructive border-destructive/30',
    };
    return variants[performance] || '';
  };

  const entityName = datasetType === 'store' ? 'Stores' : 'Products';

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{entityName} Analysis</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Detailed performance breakdown for {products.length} {entityName.toLowerCase()}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder={`Search ${entityName.toLowerCase()}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 w-[200px]"
            />
          </div>

          <Select value={filterPerformance} onValueChange={(v) => setFilterPerformance(v as any)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Performance" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="High">High</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Low">Low</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
            <SelectTrigger className="w-[140px]">
              <ArrowUpDown className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="score">Score</SelectItem>
              <SelectItem value="revenue">Revenue</SelectItem>
              <SelectItem value="sales">Sales</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map((product) => (
          <Card key={product.name} className="bg-card border-border hover:border-primary/30 transition-colors">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-base truncate" title={product.name}>
                    {product.name}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={getPerformanceBadge(product.performance)}>
                      {product.performance}
                    </Badge>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      {getTrendIcon(product.trend)}
                      {product.trend}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{product.score.toFixed(1)}</p>
                  <p className="text-xs text-muted-foreground">Score</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Revenue</p>
                  <p className="font-semibold">${product.totalRevenue.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Transactions</p>
                  <p className="font-semibold">{product.transactions.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Avg Value</p>
                  <p className="font-semibold">${product.avgValue.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Total Sales</p>
                  <p className="font-semibold">{product.totalSales.toLocaleString()}</p>
                </div>
              </div>

              {product.discountRecommendation.needed && (
                <div className="mt-4 p-3 rounded-lg bg-warning/10 border border-warning/20">
                  <p className="text-xs font-medium text-warning">
                    💰 Suggested Discount: {product.discountRecommendation.percentage}%
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {product.discountRecommendation.reason}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No {entityName.toLowerCase()} match your filters</p>
        </div>
      )}
    </div>
  );
}
