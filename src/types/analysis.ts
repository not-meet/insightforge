export interface ProductAnalysis {
  name: string;
  totalSales: number;
  totalRevenue: number;
  avgValue: number;
  transactions: number;
  performance: 'High' | 'Medium' | 'Low';
  score: number;
  trend: 'up' | 'down' | 'stable';
  discountRecommendation: {
    needed: boolean;
    percentage: number;
    reason: string;
  };
}

export interface DiscountRecommendation {
  product: string;
  currentPerformance: string;
  suggestedDiscount: number;
  expectedImpact: string;
  priority: 'High' | 'Medium' | 'Low';
}

export interface AnalysisResult {
  datasetType: 'product' | 'store' | 'transaction' | 'generic';
  metrics: {
    avgPrice: number;
    avgRating: number;
    totalSales: number;
    totalRevenue: number;
    totalProfit: number;
    uniqueProducts: number;
    totalRows: number;
    avgTemperature?: number;
    avgUnemployment?: number;
    holidaySalesImpact?: number;
  };
  products: ProductAnalysis[];
  predictions: Array<{
    name: string;
    performance: 'High' | 'Medium' | 'Low';
    score: number;
    sales: number;
    revenue: number;
  }>;
  chartData: {
    salesByProduct: Array<{ name: string; sales: number; revenue: number }>;
    salesByRegion: Array<{ name: string; value: number }>;
    salesOverTime: Array<{ date: string; sales: number; revenue: number }>;
    revenueVsProfit: Array<{ name: string; revenue: number; profit: number }>;
    performanceDistribution: Array<{ name: string; value: number }>;
    correlationData: Array<{ x: number; y: number; label: string }>;
    topPerformers: Array<{ name: string; value: number; metric: string }>;
    bottomPerformers: Array<{ name: string; value: number; metric: string }>;
  };
  discountRecommendations: DiscountRecommendation[];
  aiInsights: string;
  columnInfo: {
    detected: string[];
    mapped: Record<string, string | null>;
    sampleData: Record<string, any>;
    datasetDescription: string;
  };
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
