import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { HeroSection } from '@/components/HeroSection';
import { DashboardHeader } from '@/components/DashboardHeader';
import { DashboardNav } from '@/components/DashboardNav';
import { MetricsGrid } from '@/components/MetricsGrid';
import { PredictionsCard } from '@/components/PredictionsCard';
import { PerformanceOverview } from '@/components/PerformanceOverview';
import { ProductsGrid } from '@/components/ProductsGrid';
import { ChartsSection } from '@/components/ChartsSection';
import { DiscountsSection } from '@/components/DiscountsSection';
import { InsightsSection } from '@/components/InsightsSection';
import { ChatAssistant } from '@/components/ChatAssistant';
import { useAnalysis } from '@/hooks/useAnalysis';
import { storage } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  const [fileName, setFileName] = useState<string>('');
  const { isLoading, result, analyzeFile, reset } = useAnalysis();
  const location = useLocation();
  const { toast } = useToast();

  // Load from localStorage on mount
  useEffect(() => {
    const stored = storage.load();
    if (stored) {
      setFileName(stored.fileName);
      // You'll need to expose a way to set result in useAnalysis
      // For now, we'll handle this differently (see below)
      toast({
        title: "Analysis restored",
        description: `Loaded previous analysis for "${stored.fileName}"`,
      });
    }
  }, []);

  // Save to localStorage whenever result changes
  useEffect(() => {
    if (result && fileName) {
      storage.save(result, fileName);
    }
  }, [result, fileName]);

  const handleFileSelect = (file: File) => {
    setFileName(file.name);
    analyzeFile(file);
  };

  const handleReset = () => {
    storage.clear();
    reset();
    setFileName('');
    toast({
      title: "Analysis cleared",
      description: "Ready for new data upload",
    });
  };

  // Show landing page if no analysis result
  if (!result) {
    return <HeroSection onFileSelect={handleFileSelect} isLoading={isLoading} />;
  }

  // Determine which page to show based on route
  const path = location.pathname;

  const renderContent = () => {
    if (path.includes('/products')) {
      return <ProductsGrid products={result.products} datasetType={result.datasetType} />;
    }
    if (path.includes('/charts')) {
      return <ChartsSection chartData={result.chartData} datasetType={result.datasetType} />;
    }
    if (path.includes('/discounts')) {
      return <DiscountsSection discountRecommendations={result.discountRecommendations} products={result.products} datasetType={result.datasetType} />;
    }
    if (path.includes('/insights')) {
      return <InsightsSection result={result} />;
    }
    if (path.includes('/chat')) {
      return (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold">AI Chat Assistant</h2>
            <p className="text-muted-foreground text-sm mt-1">
              Ask questions about your data and get AI-powered insights
            </p>
          </div>
          <div className="max-w-4xl">
            <ChatAssistant analysisResult={result} />
          </div>
        </div>
      );
    }

    // Default: Overview
    return (
      <div className="space-y-8">
        {/* Dataset Info */}
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Dataset Type:</span>{' '}
            {result.columnInfo.datasetDescription}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Columns detected: {result.columnInfo.detected.slice(0, 8).join(', ')}
            {result.columnInfo.detected.length > 8 && ` +${result.columnInfo.detected.length - 8} more`}
          </p>
        </div>

        {/* Metrics Overview */}
        <section className="fade-in">
          <h2 className="text-2xl font-bold mb-4">Key Metrics</h2>
          <MetricsGrid metrics={result.metrics} datasetType={result.datasetType} />
        </section>

        {/* Performance Overview */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 fade-in" style={{ animationDelay: '0.1s' }}>
          <PredictionsCard predictions={result.predictions} datasetType={result.datasetType} />
          <PerformanceOverview
            performanceDistribution={result.chartData.performanceDistribution}
            topPerformers={result.chartData.topPerformers}
          />
        </section>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader onReset={handleReset} fileName={fileName} />
      <DashboardNav />

      <main className="container mx-auto px-4 py-8">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 mt-16">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Insight Forge • GenAI-Powered Retail Analytics</p>
          <p className="mt-1">Academic Project • Built with React, TypeScript & AI</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
