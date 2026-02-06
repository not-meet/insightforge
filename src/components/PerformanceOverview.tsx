import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

interface PerformanceOverviewProps {
  performanceDistribution: Array<{ name: string; value: number }>;
  topPerformers: Array<{ name: string; value: number; metric: string }>;
}

const PERFORMANCE_COLORS = {
  High: 'hsl(142, 76%, 50%)',
  Medium: 'hsl(38, 92%, 50%)',
  Low: 'hsl(0, 72%, 51%)',
};

export function PerformanceOverview({ performanceDistribution, topPerformers }: PerformanceOverviewProps) {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Performance Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {/* Pie Chart */}
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={performanceDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  dataKey="value"
                  nameKey="name"
                >
                  {performanceDistribution.map((entry) => (
                    <Cell 
                      key={entry.name} 
                      fill={PERFORMANCE_COLORS[entry.name as keyof typeof PERFORMANCE_COLORS] || 'hsl(215, 20%, 65%)'} 
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="flex flex-col justify-center space-y-3">
            {performanceDistribution.map((item) => (
              <div key={item.name} className="flex items-center gap-3">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: PERFORMANCE_COLORS[item.name as keyof typeof PERFORMANCE_COLORS] }}
                />
                <span className="text-sm text-muted-foreground">{item.name}</span>
                <span className="text-sm font-semibold ml-auto">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top 3 */}
        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground mb-2">Top Performers by Revenue</p>
          <div className="space-y-2">
            {topPerformers.slice(0, 3).map((p, i) => (
              <div key={p.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span className="text-muted-foreground">{i + 1}.</span>
                  <span className="truncate max-w-[150px]" title={p.name}>{p.name}</span>
                </span>
                <span className="font-semibold text-success">
                  ${p.value >= 1000000 
                    ? `${(p.value / 1000000).toFixed(1)}M` 
                    : p.value >= 1000 
                      ? `${(p.value / 1000).toFixed(0)}k`
                      : p.value.toLocaleString()
                  }
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
