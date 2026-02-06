import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface DataRow {
  [key: string]: string | number | null;
}

interface ProductAnalysis {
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

interface AnalysisResult {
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
  discountRecommendations: Array<{
    product: string;
    currentPerformance: string;
    suggestedDiscount: number;
    expectedImpact: string;
    priority: 'High' | 'Medium' | 'Low';
  }>;
  aiInsights: string;
  columnInfo: {
    detected: string[];
    mapped: Record<string, string | null>;
    sampleData: Record<string, any>;
    datasetDescription: string;
  };
}

// Enhanced column detection with much broader patterns
function detectColumns(headers: string[]): { mapping: Record<string, string | null>; datasetType: string } {
  const lowerHeaders = headers.map(h => h.toLowerCase().trim().replace(/[_\s]+/g, '_'));
  
  const mapping: Record<string, string | null> = {
    product: null,
    sales: null,
    price: null,
    rating: null,
    revenue: null,
    profit: null,
    cost: null,
    quantity: null,
    date: null,
    region: null,
    category: null,
    store: null,
    temperature: null,
    unemployment: null,
    holiday: null,
    cpi: null,
    fuel: null,
    visits: null,
    customers: null,
    discount: null,
  };

  // Product/Item/Store name detection - very broad
  const productPatterns = [
    'product', 'item', 'name', 'product_name', 'item_type', 'coffee_name', 
    'item_name', 'sku', 'description', 'title', 'goods', 'merchandise'
  ];
  for (const pattern of productPatterns) {
    const idx = lowerHeaders.findIndex(h => h.includes(pattern) || h === pattern);
    if (idx !== -1) {
      mapping.product = headers[idx];
      break;
    }
  }

  // Store detection (for store-level datasets)
  const storePatterns = ['store', 'store_id', 'storeid', 'branch', 'location_id', 'outlet'];
  for (const pattern of storePatterns) {
    const idx = lowerHeaders.findIndex(h => h === pattern || h.includes(pattern));
    if (idx !== -1) {
      mapping.store = headers[idx];
      if (!mapping.product) mapping.product = headers[idx]; // Use store as product if no product found
      break;
    }
  }

  // Sales/Units detection - expanded
  const salesPatterns = [
    'weekly_sales', 'weekly sales', 'units_sold', 'units sold', 'quantity', 
    'sales', 'qty', 'count', 'volume', 'units', 'sold', 'transactions',
    'num_sold', 'items_sold', 'total_units'
  ];
  for (const pattern of salesPatterns) {
    const idx = lowerHeaders.findIndex(h => h === pattern || h.includes(pattern));
    if (idx !== -1) {
      mapping.sales = headers[idx];
      break;
    }
  }

  // Price detection
  const pricePatterns = ['unit_price', 'unit price', 'price', 'amount', 'cost_per_unit', 'item_price', 'selling_price'];
  for (const pattern of pricePatterns) {
    const idx = lowerHeaders.findIndex(h => h === pattern || h.includes(pattern));
    if (idx !== -1 && !lowerHeaders[idx].includes('fuel')) {
      mapping.price = headers[idx];
      break;
    }
  }

  // Revenue detection
  const revenuePatterns = ['total_revenue', 'total revenue', 'revenue', 'gross_sales', 'net_sales', 'sales_amount', 'total_sales'];
  for (const pattern of revenuePatterns) {
    const idx = lowerHeaders.findIndex(h => h === pattern || (h.includes(pattern) && !h.includes('cost') && !h.includes('profit')));
    if (idx !== -1) {
      mapping.revenue = headers[idx];
      break;
    }
  }

  // If no revenue but we have sales column with $ values, use that as revenue
  if (!mapping.revenue && mapping.sales) {
    const salesLower = mapping.sales.toLowerCase();
    if (salesLower.includes('weekly_sales') || salesLower.includes('amount') || salesLower.includes('revenue')) {
      mapping.revenue = mapping.sales;
    }
  }

  // Profit detection
  const profitPatterns = ['total_profit', 'total profit', 'profit', 'margin', 'net_profit', 'gross_profit'];
  for (const pattern of profitPatterns) {
    const idx = lowerHeaders.findIndex(h => h === pattern || h.includes(pattern));
    if (idx !== -1) {
      mapping.profit = headers[idx];
      break;
    }
  }

  // Date detection - expanded
  const datePatterns = ['date', 'datetime', 'order_date', 'order date', 'timestamp', 'time', 'day', 'week', 'month', 'year', 'period'];
  for (const pattern of datePatterns) {
    const idx = lowerHeaders.findIndex(h => h === pattern || h.includes(pattern));
    if (idx !== -1) {
      mapping.date = headers[idx];
      break;
    }
  }

  // Region detection
  const regionPatterns = ['region', 'country', 'location', 'area', 'territory', 'state', 'city', 'zone', 'market'];
  for (const pattern of regionPatterns) {
    const idx = lowerHeaders.findIndex(h => h === pattern || h.includes(pattern));
    if (idx !== -1 && !lowerHeaders[idx].includes('id')) {
      mapping.region = headers[idx];
      break;
    }
  }

  // Category detection  
  const categoryPatterns = ['category', 'type', 'channel', 'sales_channel', 'segment', 'department', 'class'];
  for (const pattern of categoryPatterns) {
    const idx = lowerHeaders.findIndex(h => (h === pattern || h.includes(pattern)) && !h.includes('item') && !h.includes('product'));
    if (idx !== -1) {
      mapping.category = headers[idx];
      break;
    }
  }

  // Temperature detection (for Walmart-style data)
  const tempPatterns = ['temperature', 'temp', 'weather'];
  for (const pattern of tempPatterns) {
    const idx = lowerHeaders.findIndex(h => h === pattern || h.includes(pattern));
    if (idx !== -1) {
      mapping.temperature = headers[idx];
      break;
    }
  }

  // Unemployment detection
  const unemployPatterns = ['unemployment', 'unemploy', 'jobless'];
  for (const pattern of unemployPatterns) {
    const idx = lowerHeaders.findIndex(h => h === pattern || h.includes(pattern));
    if (idx !== -1) {
      mapping.unemployment = headers[idx];
      break;
    }
  }

  // Holiday detection
  const holidayPatterns = ['holiday', 'holiday_flag', 'is_holiday', 'festive'];
  for (const pattern of holidayPatterns) {
    const idx = lowerHeaders.findIndex(h => h === pattern || h.includes(pattern));
    if (idx !== -1) {
      mapping.holiday = headers[idx];
      break;
    }
  }

  // CPI detection
  const cpiPatterns = ['cpi', 'consumer_price', 'inflation'];
  for (const pattern of cpiPatterns) {
    const idx = lowerHeaders.findIndex(h => h === pattern || h.includes(pattern));
    if (idx !== -1) {
      mapping.cpi = headers[idx];
      break;
    }
  }

  // Fuel price detection
  const fuelPatterns = ['fuel', 'fuel_price', 'gas_price', 'petrol'];
  for (const pattern of fuelPatterns) {
    const idx = lowerHeaders.findIndex(h => h === pattern || h.includes(pattern));
    if (idx !== -1) {
      mapping.fuel = headers[idx];
      break;
    }
  }

  // Rating detection
  const ratingPatterns = ['rating', 'score', 'stars', 'review', 'satisfaction'];
  for (const pattern of ratingPatterns) {
    const idx = lowerHeaders.findIndex(h => h === pattern || h.includes(pattern));
    if (idx !== -1) {
      mapping.rating = headers[idx];
      break;
    }
  }

  // Visits/Traffic detection
  const visitPatterns = ['visits', 'visitors', 'traffic', 'footfall', 'customers'];
  for (const pattern of visitPatterns) {
    const idx = lowerHeaders.findIndex(h => h === pattern || h.includes(pattern));
    if (idx !== -1) {
      mapping.visits = headers[idx];
      break;
    }
  }

  // Discount detection
  const discountPatterns = ['discount', 'markdown', 'promotion', 'promo', 'offer'];
  for (const pattern of discountPatterns) {
    const idx = lowerHeaders.findIndex(h => h === pattern || h.includes(pattern));
    if (idx !== -1) {
      mapping.discount = headers[idx];
      break;
    }
  }

  // Determine dataset type
  let datasetType = 'generic';
  if (mapping.store && !mapping.product) {
    datasetType = 'store';
  } else if (mapping.product && (mapping.sales || mapping.revenue)) {
    datasetType = 'product';
  } else if (mapping.date && mapping.sales) {
    datasetType = 'transaction';
  }

  return { mapping, datasetType };
}

function parseCSV(csvText: string): { headers: string[]; rows: DataRow[] } {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) {
    throw new Error('CSV must have at least a header row and one data row');
  }

  const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
  const rows: DataRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    
    // Handle quoted values with commas
    const values: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (const char of line) {
      if (char === '"' || char === "'") {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());

    const row: DataRow = {};
    headers.forEach((header, idx) => {
      const val = values[idx]?.replace(/^["']|["']$/g, '') || '';
      // Try to parse as number
      const num = parseFloat(val.replace(/[$,]/g, '')); // Remove $ and , for parsing
      row[header] = isNaN(num) ? val : num;
    });
    rows.push(row);
  }

  return { headers, rows };
}

function analyzeData(headers: string[], rows: DataRow[], columnMapping: Record<string, string | null>, datasetType: string): Omit<AnalysisResult, 'aiInsights'> {
  const getVal = (row: DataRow, field: string | null): number => {
    if (!field || row[field] === null || row[field] === undefined) return 0;
    const val = row[field];
    return typeof val === 'number' ? val : parseFloat(String(val).replace(/[$,]/g, '')) || 0;
  };

  const getStr = (row: DataRow, field: string | null): string => {
    if (!field || row[field] === null || row[field] === undefined) return '';
    return String(row[field]);
  };

  // Calculate metrics with flexible handling
  let totalPrice = 0;
  let priceCount = 0;
  let totalRating = 0;
  let ratingCount = 0;
  let totalSales = 0;
  let totalRevenue = 0;
  let totalProfit = 0;
  let totalTemp = 0;
  let tempCount = 0;
  let totalUnemploy = 0;
  let unemployCount = 0;
  let holidaySales = 0;
  let nonHolidaySales = 0;

  const productStats: Record<string, { 
    sales: number; 
    revenue: number; 
    profit: number; 
    count: number;
    values: number[];
    dates: string[];
  }> = {};
  
  const regionStats: Record<string, number> = {};
  const dateStats: Record<string, { sales: number; revenue: number }> = {};
  const categoryStats: Record<string, number> = {};

  for (const row of rows) {
    // Price
    const price = getVal(row, columnMapping.price);
    if (price > 0) {
      totalPrice += price;
      priceCount++;
    }

    // Rating
    const rating = getVal(row, columnMapping.rating);
    if (rating > 0 && rating <= 5) {
      totalRating += rating;
      ratingCount++;
    }

    // Sales/Quantity - flexible handling
    let sales = getVal(row, columnMapping.sales);
    
    // For store-level data where "sales" is actually revenue
    const salesColName = columnMapping.sales?.toLowerCase() || '';
    if (salesColName.includes('weekly_sales') || salesColName.includes('revenue') || salesColName.includes('amount')) {
      // This is revenue, not units
      let revenue = sales;
      if (revenue === 0) revenue = getVal(row, columnMapping.revenue);
      totalRevenue += revenue;
      sales = 1; // Count as 1 transaction
    } else {
      if (sales === 0 && columnMapping.revenue && price > 0) {
        sales = getVal(row, columnMapping.revenue) / price;
      }
      if (sales === 0) sales = 1;
      
      // Revenue
      let revenue = getVal(row, columnMapping.revenue);
      if (revenue === 0 && price > 0) {
        revenue = price * sales;
      }
      totalRevenue += revenue;
    }
    
    totalSales += sales;

    // Profit
    const profit = getVal(row, columnMapping.profit);
    totalProfit += profit;

    // Temperature (for economic indicators)
    const temp = getVal(row, columnMapping.temperature);
    if (temp !== 0) {
      totalTemp += temp;
      tempCount++;
    }

    // Unemployment
    const unemploy = getVal(row, columnMapping.unemployment);
    if (unemploy !== 0) {
      totalUnemploy += unemploy;
      unemployCount++;
    }

    // Holiday impact
    const holiday = getVal(row, columnMapping.holiday);
    const saleValue = getVal(row, columnMapping.sales) || getVal(row, columnMapping.revenue);
    if (holiday === 1) {
      holidaySales += saleValue;
    } else {
      nonHolidaySales += saleValue;
    }

    // Product/Store aggregation
    let productName = getStr(row, columnMapping.product);
    if (!productName && columnMapping.store) {
      productName = `Store ${getStr(row, columnMapping.store)}`;
    }
    if (!productName) {
      productName = 'Unknown';
    }
    
    if (!productStats[productName]) {
      productStats[productName] = { sales: 0, revenue: 0, profit: 0, count: 0, values: [], dates: [] };
    }
    productStats[productName].sales += sales;
    productStats[productName].revenue += getVal(row, columnMapping.sales) || getVal(row, columnMapping.revenue);
    productStats[productName].profit += profit;
    productStats[productName].count++;
    productStats[productName].values.push(getVal(row, columnMapping.sales) || getVal(row, columnMapping.revenue));
    
    const date = getStr(row, columnMapping.date);
    if (date) productStats[productName].dates.push(date);

    // Region aggregation
    const region = getStr(row, columnMapping.region);
    if (region) {
      regionStats[region] = (regionStats[region] || 0) + (getVal(row, columnMapping.sales) || getVal(row, columnMapping.revenue));
    }

    // Category aggregation
    const category = getStr(row, columnMapping.category);
    if (category) {
      categoryStats[category] = (categoryStats[category] || 0) + (getVal(row, columnMapping.sales) || getVal(row, columnMapping.revenue));
    }

    // Date aggregation
    if (date) {
      // Try multiple date formats
      let dateKey = '';
      
      // DD-MM-YYYY format
      const ddmmyyyy = date.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
      if (ddmmyyyy) {
        dateKey = `${ddmmyyyy[3]}-${ddmmyyyy[2].padStart(2, '0')}`;
      }
      
      // YYYY-MM-DD format
      const yyyymmdd = date.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
      if (!dateKey && yyyymmdd) {
        dateKey = `${yyyymmdd[1]}-${yyyymmdd[2].padStart(2, '0')}`;
      }
      
      // Month-Year or other formats
      if (!dateKey) {
        dateKey = date.slice(0, 7);
      }
      
      if (dateKey) {
        if (!dateStats[dateKey]) {
          dateStats[dateKey] = { sales: 0, revenue: 0 };
        }
        dateStats[dateKey].sales += sales;
        dateStats[dateKey].revenue += getVal(row, columnMapping.sales) || getVal(row, columnMapping.revenue);
      }
    }
  }

  // Calculate performance scores and trends for products
  const maxRevenue = Math.max(...Object.values(productStats).map(p => p.revenue));
  const maxSales = Math.max(...Object.values(productStats).map(p => p.sales));
  
  const products: ProductAnalysis[] = Object.entries(productStats)
    .map(([name, stats]) => {
      const normalizedRevenue = stats.revenue / (maxRevenue || 1);
      const normalizedSales = stats.sales / (maxSales || 1);
      const score = (normalizedRevenue * 0.6 + normalizedSales * 0.4) * 100;
      
      // Calculate trend from values
      let trend: 'up' | 'down' | 'stable' = 'stable';
      if (stats.values.length >= 2) {
        const firstHalf = stats.values.slice(0, Math.floor(stats.values.length / 2));
        const secondHalf = stats.values.slice(Math.floor(stats.values.length / 2));
        const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
        
        if (secondAvg > firstAvg * 1.1) trend = 'up';
        else if (secondAvg < firstAvg * 0.9) trend = 'down';
      }
      
      // Discount recommendation logic
      const performance = score > 15 ? 'High' : score > 5 ? 'Medium' : 'Low';
      let discountRecommendation = {
        needed: false,
        percentage: 0,
        reason: 'Performance is satisfactory'
      };
      
      if (performance === 'Low' && trend === 'down') {
        discountRecommendation = {
          needed: true,
          percentage: 15,
          reason: 'Low performance with declining trend - significant discount needed to boost sales'
        };
      } else if (performance === 'Low') {
        discountRecommendation = {
          needed: true,
          percentage: 10,
          reason: 'Low performance - moderate discount recommended to increase visibility'
        };
      } else if (performance === 'Medium' && trend === 'down') {
        discountRecommendation = {
          needed: true,
          percentage: 5,
          reason: 'Declining trend detected - small promotional discount may help'
        };
      }
      
      return {
        name,
        totalSales: Math.round(stats.sales),
        totalRevenue: Math.round(stats.revenue * 100) / 100,
        avgValue: stats.count > 0 ? Math.round((stats.revenue / stats.count) * 100) / 100 : 0,
        transactions: stats.count,
        performance,
        score: Math.round(score * 100) / 100,
        trend,
        discountRecommendation,
      };
    })
    .sort((a, b) => b.score - a.score);

  // Performance distribution
  const performanceDistribution = [
    { name: 'High', value: products.filter(p => p.performance === 'High').length },
    { name: 'Medium', value: products.filter(p => p.performance === 'Medium').length },
    { name: 'Low', value: products.filter(p => p.performance === 'Low').length },
  ].filter(p => p.value > 0);

  // Discount recommendations
  const discountRecommendations = products
    .filter(p => p.discountRecommendation.needed)
    .slice(0, 10)
    .map(p => ({
      product: p.name,
      currentPerformance: p.performance,
      suggestedDiscount: p.discountRecommendation.percentage,
      expectedImpact: p.trend === 'down' 
        ? 'Could reverse declining sales trend and boost visibility'
        : 'May increase transaction volume and market share',
      priority: p.performance === 'Low' && p.trend === 'down' ? 'High' : 
               p.performance === 'Low' ? 'Medium' : 'Low' as 'High' | 'Medium' | 'Low',
    }));

  // Legacy predictions for backward compatibility
  const predictions = products.slice(0, 10).map(p => ({
    name: p.name,
    performance: p.performance,
    score: p.score,
    sales: p.totalSales,
    revenue: p.totalRevenue,
  }));

  // Chart data
  const salesByProduct = products.slice(0, 10).map(p => ({
    name: p.name.length > 15 ? p.name.slice(0, 15) + '...' : p.name,
    sales: p.totalSales,
    revenue: p.totalRevenue,
  }));

  const salesByRegion = Object.entries(regionStats)
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  // If no region data, use category data for pie chart
  const pieChartData = salesByRegion.length > 0 ? salesByRegion : 
    Object.entries(categoryStats)
      .map(([name, value]) => ({ name, value: Math.round(value) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);

  const salesOverTime = Object.entries(dateStats)
    .map(([date, stats]) => ({
      date,
      sales: Math.round(stats.sales),
      revenue: Math.round(stats.revenue),
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-24);

  // Revenue vs Profit chart
  const revenueVsProfit = products.slice(0, 10).map(p => ({
    name: p.name.length > 12 ? p.name.slice(0, 12) + '...' : p.name,
    revenue: p.totalRevenue,
    profit: productStats[p.name]?.profit || 0,
  }));

  // Top and bottom performers
  const topPerformers = products.slice(0, 5).map(p => ({
    name: p.name,
    value: p.totalRevenue,
    metric: 'Revenue',
  }));

  const bottomPerformers = [...products].reverse().slice(0, 5).map(p => ({
    name: p.name,
    value: p.totalRevenue,
    metric: 'Revenue',
  }));

  // Correlation data (temperature vs sales for Walmart-style data)
  const correlationData: Array<{ x: number; y: number; label: string }> = [];
  if (columnMapping.temperature && columnMapping.sales) {
    for (const row of rows.slice(0, 100)) {
      const x = getVal(row, columnMapping.temperature);
      const y = getVal(row, columnMapping.sales);
      if (x > 0 && y > 0) {
        correlationData.push({ x, y, label: getStr(row, columnMapping.date) || 'Data point' });
      }
    }
  }

  // Determine dataset description
  let datasetDescription = 'Generic retail dataset';
  if (datasetType === 'store') {
    datasetDescription = `Store-level sales data with ${Object.keys(productStats).length} unique stores`;
  } else if (datasetType === 'product') {
    datasetDescription = `Product-level sales data with ${Object.keys(productStats).length} unique products`;
  } else if (datasetType === 'transaction') {
    datasetDescription = `Transaction data spanning ${Object.keys(dateStats).length} time periods`;
  }

  // Calculate holiday impact
  const holidayImpact = nonHolidaySales > 0 
    ? ((holidaySales / (rows.filter(r => getVal(r, columnMapping.holiday) === 1).length || 1)) / 
       (nonHolidaySales / (rows.filter(r => getVal(r, columnMapping.holiday) !== 1).length || 1)) - 1) * 100
    : 0;

  return {
    datasetType: datasetType as 'product' | 'store' | 'transaction' | 'generic',
    metrics: {
      avgPrice: priceCount > 0 ? Math.round(totalPrice / priceCount * 100) / 100 : 
                totalRevenue / rows.length > 0 ? Math.round(totalRevenue / rows.length * 100) / 100 : 0,
      avgRating: ratingCount > 0 ? Math.round(totalRating / ratingCount * 100) / 100 : 0,
      totalSales: Math.round(totalSales),
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalProfit: Math.round(totalProfit * 100) / 100,
      uniqueProducts: Object.keys(productStats).length,
      totalRows: rows.length,
      ...(tempCount > 0 && { avgTemperature: Math.round(totalTemp / tempCount * 10) / 10 }),
      ...(unemployCount > 0 && { avgUnemployment: Math.round(totalUnemploy / unemployCount * 100) / 100 }),
      ...(holidayImpact !== 0 && { holidaySalesImpact: Math.round(holidayImpact * 10) / 10 }),
    },
    products,
    predictions,
    chartData: {
      salesByProduct,
      salesByRegion: pieChartData,
      salesOverTime,
      revenueVsProfit,
      performanceDistribution,
      correlationData,
      topPerformers,
      bottomPerformers,
    },
    discountRecommendations,
    columnInfo: {
      detected: headers,
      mapped: columnMapping,
      sampleData: rows[0] || {},
      datasetDescription,
    },
  };
}

async function generateAIInsights(analysisResult: Omit<AnalysisResult, 'aiInsights'>): Promise<string> {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) {
    console.error("LOVABLE_API_KEY is not configured");
    return "AI insights unavailable. API key not configured.";
  }

  const topProducts = analysisResult.products.slice(0, 5);
  const lowPerformers = analysisResult.products.filter(p => p.performance === 'Low').slice(0, 3);
  const needsDiscount = analysisResult.discountRecommendations.slice(0, 3);

  const prompt = `You are a retail analytics expert. Analyze this ${analysisResult.datasetType} sales data and provide actionable business insights.

DATASET TYPE: ${analysisResult.columnInfo.datasetDescription}

DATA SUMMARY:
- Total Revenue: $${analysisResult.metrics.totalRevenue.toLocaleString()}
- Total Transactions: ${analysisResult.metrics.totalSales.toLocaleString()}
- Total Profit: $${analysisResult.metrics.totalProfit.toLocaleString()}
- Average Transaction Value: $${analysisResult.metrics.avgPrice}
- Unique ${analysisResult.datasetType === 'store' ? 'Stores' : 'Products'}: ${analysisResult.metrics.uniqueProducts}
- Data Points: ${analysisResult.metrics.totalRows}
${analysisResult.metrics.avgTemperature ? `- Average Temperature: ${analysisResult.metrics.avgTemperature}°F` : ''}
${analysisResult.metrics.avgUnemployment ? `- Average Unemployment Rate: ${analysisResult.metrics.avgUnemployment}%` : ''}
${analysisResult.metrics.holidaySalesImpact ? `- Holiday Sales Impact: ${analysisResult.metrics.holidaySalesImpact > 0 ? '+' : ''}${analysisResult.metrics.holidaySalesImpact}%` : ''}

TOP PERFORMING ${analysisResult.datasetType === 'store' ? 'STORES' : 'PRODUCTS'}:
${topProducts.map(p => `- ${p.name}: $${p.totalRevenue.toLocaleString()} revenue, ${p.transactions} transactions (${p.performance} performance, Trend: ${p.trend})`).join('\n')}

LOW PERFORMING ${analysisResult.datasetType === 'store' ? 'STORES' : 'PRODUCTS'}:
${lowPerformers.map(p => `- ${p.name}: $${p.totalRevenue.toLocaleString()} revenue, ${p.transactions} transactions (Trend: ${p.trend})`).join('\n') || 'None identified'}

DISCOUNT RECOMMENDATIONS:
${needsDiscount.map(d => `- ${d.product}: Suggest ${d.suggestedDiscount}% discount (${d.priority} priority) - ${d.expectedImpact}`).join('\n') || 'No immediate discounts recommended'}

Please provide:
1. **Executive Summary** (2-3 sentences about overall performance and data type)
2. **Key Insights** (4-5 bullet points about trends, patterns, and notable findings)
3. **Per-${analysisResult.datasetType === 'store' ? 'Store' : 'Product'} Analysis** (Top performers vs underperformers comparison)
4. **Discount & Pricing Strategy** (Specific recommendations with expected ROI)
5. **Actionable Recommendations** (3-4 prioritized strategies to improve overall performance)
6. **Risk Factors** (2-3 potential concerns to monitor)

Keep the language professional but accessible. Focus on practical, data-driven advice specific to this ${analysisResult.datasetType} dataset.`;

  try {
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: "You are a senior retail analytics consultant providing data-driven insights. Adapt your analysis based on the dataset type (store-level, product-level, or transaction data)." },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return "AI insights temporarily unavailable due to rate limiting. Please try again in a moment.";
      }
      if (response.status === 402) {
        return "AI insights unavailable. Please check your Lovable AI credits.";
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return "AI insights temporarily unavailable.";
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "Unable to generate insights.";
  } catch (error) {
    console.error("Error generating AI insights:", error);
    return "AI insights temporarily unavailable due to an error.";
  }
}

// Constants for memory management
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB limit
const MAX_ROWS_TO_PROCESS = 50000; // Sample large datasets

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return new Response(
        JSON.stringify({ error: "No CSV file provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Analyzing file: ${file.name}, size: ${file.size} bytes`);

    // Check file size limit
    if (file.size > MAX_FILE_SIZE) {
      return new Response(
        JSON.stringify({ 
          error: `File too large (${Math.round(file.size / 1024 / 1024)}MB). Maximum size is 10MB. Please use a smaller dataset or sample your data.` 
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const csvText = await file.text();
    let { headers, rows } = parseCSV(csvText);
    
    // Sample large datasets to prevent memory issues
    let isSampled = false;
    if (rows.length > MAX_ROWS_TO_PROCESS) {
      console.log(`Dataset has ${rows.length} rows, sampling to ${MAX_ROWS_TO_PROCESS}`);
      // Take evenly distributed sample
      const step = Math.floor(rows.length / MAX_ROWS_TO_PROCESS);
      rows = rows.filter((_, i) => i % step === 0).slice(0, MAX_ROWS_TO_PROCESS);
      isSampled = true;
    }
    
    console.log(`Parsed ${rows.length} rows with columns: ${headers.join(", ")}`);

    const { mapping: columnMapping, datasetType } = detectColumns(headers);
    console.log("Column mapping:", columnMapping);
    console.log("Dataset type:", datasetType);

    const analysisResult = analyzeData(headers, rows, columnMapping, datasetType);
    
    // Add sampling note to description if sampled
    if (isSampled) {
      analysisResult.columnInfo.datasetDescription += ` (sampled from larger dataset)`;
    }
    
    // Generate AI insights
    const aiInsights = await generateAIInsights(analysisResult);

    const result: AnalysisResult = {
      ...analysisResult,
      aiInsights,
    };

    console.log("Analysis complete. Metrics:", result.metrics);
    console.log("Products analyzed:", result.products.length);

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Analysis error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
