import { Upload, Sparkles, BarChart3, Zap } from 'lucide-react';

interface HeroSectionProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

export function HeroSection({ onFileSelect, isLoading }: HeroSectionProps) {
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.csv')) {
      onFileSelect(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <section className="min-h-screen flex flex-col items-center justify-center px-4 py-16 relative overflow-hidden">
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-gradient-glow pointer-events-none" />
      
      {/* Animated background elements */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

      <div className="relative z-10 max-w-4xl mx-auto text-center space-y-8">
        {/* Logo and Title */}
        <div className="space-y-4 fade-in">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 rounded-xl bg-gradient-primary glow-primary">
              <Zap className="w-8 h-8 text-primary-foreground" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
            <span className="gradient-text">Insight Forge</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Transform raw retail CSV data into actionable insights with AI-powered analysis
          </p>
        </div>

        {/* Features Pills */}
        <div className="flex flex-wrap items-center justify-center gap-3 fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border">
            <BarChart3 className="w-4 h-4 text-primary" />
            <span className="text-sm">Smart Charts</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border">
            <Sparkles className="w-4 h-4 text-accent" />
            <span className="text-sm">AI Insights</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border">
            <Zap className="w-4 h-4 text-warning" />
            <span className="text-sm">Performance Prediction</span>
          </div>
        </div>

        {/* Upload Area */}
        <div 
          className="fade-in" 
          style={{ animationDelay: '0.4s' }}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
        >
          <label 
            htmlFor="file-upload"
            className={`
              block w-full max-w-xl mx-auto p-12 rounded-2xl border-2 border-dashed
              transition-all duration-300 cursor-pointer group
              ${isLoading 
                ? 'border-primary/50 bg-primary/5 cursor-wait' 
                : 'border-border hover:border-primary/50 hover:bg-card/50'
              }
            `}
          >
            <div className="flex flex-col items-center gap-4">
              <div className={`
                p-4 rounded-full bg-secondary transition-all duration-300
                ${isLoading ? 'pulse-glow' : 'group-hover:bg-primary/10 group-hover:scale-110'}
              `}>
                <Upload className={`w-8 h-8 ${isLoading ? 'text-primary animate-pulse' : 'text-muted-foreground group-hover:text-primary'}`} />
              </div>
              
              <div className="text-center">
                <p className="text-lg font-medium">
                  {isLoading ? 'Analyzing your data...' : 'Drop your CSV file here'}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {isLoading ? 'This may take a moment' : 'or click to browse'}
                </p>
              </div>
            </div>
            
            <input
              id="file-upload"
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              disabled={isLoading}
              className="sr-only"
            />
          </label>
        </div>

        {/* Sample Data Note */}
        <p className="text-sm text-muted-foreground fade-in" style={{ animationDelay: '0.6s' }}>
          Supports various Kaggle retail CSV formats • Auto-detects columns • No data stored
        </p>
      </div>
    </section>
  );
}
