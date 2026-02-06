import { ArrowLeft, Download, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DashboardHeaderProps {
  onReset: () => void;
  fileName?: string;
}

export function DashboardHeader({ onReset, fileName }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onReset} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            New Analysis
          </Button>
          
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Analyzing:</span>
            <span className="text-sm font-medium truncate max-w-[200px]">
              {fileName || 'Unknown file'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold">
            <span className="gradient-text">Insight Forge</span>
          </h1>
        </div>
      </div>
    </header>
  );
}
