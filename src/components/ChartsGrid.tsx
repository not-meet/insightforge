import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import type { AnalysisResult } from '@/types/analysis';

interface ChartsGridProps {
  chartData: AnalysisResult['chartData'];
}

const CHART_COLORS = [
  'hsl(187, 92%, 52%)',  // cyan
  'hsl(210, 100%, 60%)', // blue
  'hsl(258, 90%, 66%)',  // purple
  'hsl(340, 82%, 60%)',  // pink
  'hsl(24, 95%, 60%)',   // orange
  'hsl(142, 76%, 50%)',  // green
  'hsl(38, 92%, 50%)',   // yellow
  'hsl(270, 80%, 60%)',  // violet
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  
  return (
    <div className="bg-popover border border-border rounded-lg p-3 shadow-lg">
      <p className="font-medium text-sm mb-1">{label}</p>
      {payload.map((entry: any, index: number) => (
        <p key={index} className="text-xs text-muted-foreground">
          {entry.name}: {typeof entry.value === 'number' 
            ? entry.value.toLocaleString() 
            : entry.value}
        </p>
      ))}
    </div>
  );
};

export function ChartsGrid({ chartData }: ChartsGridProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Sales by Product Bar Chart */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Sales by Product</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.salesByProduct} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 22%)" />
                <XAxis 
                  type="number" 
                  tickFormatter={(v) => v.toLocaleString()}
                  tick={{ fill: 'hsl(215, 20%, 65%)', fontSize: 11 }}
                />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  width={100}
                  tick={{ fill: 'hsl(215, 20%, 65%)', fontSize: 11 }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="sales" 
                  fill="hsl(187, 92%, 52%)" 
                  radius={[0, 4, 4, 0]}
                  name="Units Sold"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Revenue by Product Bar Chart */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Revenue by Product</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.salesByProduct} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 22%)" />
                <XAxis 
                  type="number" 
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                  tick={{ fill: 'hsl(215, 20%, 65%)', fontSize: 11 }}
                />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  width={100}
                  tick={{ fill: 'hsl(215, 20%, 65%)', fontSize: 11 }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="revenue" 
                  fill="hsl(142, 76%, 50%)" 
                  radius={[0, 4, 4, 0]}
                  name="Revenue ($)"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Regional Distribution Pie Chart */}
      {chartData.salesByRegion.length > 0 && (
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Revenue by Region</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.salesByRegion}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    innerRadius={40}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name.slice(0, 10)}${name.length > 10 ? '...' : ''} (${(percent * 100).toFixed(0)}%)`}
                    labelLine={{ stroke: 'hsl(215, 20%, 65%)' }}
                  >
                    {chartData.salesByRegion.map((_, index) => (
                      <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sales Over Time Line Chart */}
      {chartData.salesOverTime.length > 0 && (
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Sales Trend Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData.salesOverTime}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 22%)" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fill: 'hsl(215, 20%, 65%)', fontSize: 11 }}
                  />
                  <YAxis 
                    tick={{ fill: 'hsl(215, 20%, 65%)', fontSize: 11 }}
                    tickFormatter={(v) => v.toLocaleString()}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="hsl(187, 92%, 52%)" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(187, 92%, 52%)', strokeWidth: 0, r: 3 }}
                    name="Units Sold"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="hsl(142, 76%, 50%)" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(142, 76%, 50%)', strokeWidth: 0, r: 3 }}
                    name="Revenue ($)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
