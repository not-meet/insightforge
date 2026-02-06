import { Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ReactMarkdown from 'react-markdown';

interface AIInsightsCardProps {
  insights: string;
}

export function AIInsightsCard({ insights }: AIInsightsCardProps) {
  return (
    <Card className="bg-card border-border overflow-hidden">
      <CardHeader className="pb-3 border-b border-border bg-gradient-to-r from-primary/5 to-accent/5">
        <CardTitle className="text-lg flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-gradient-primary">
            <Sparkles className="w-4 h-4 text-primary-foreground" />
          </div>
          AI-Generated Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="prose prose-sm prose-invert max-w-none">
          <ReactMarkdown
            components={{
              h1: ({ children }) => <h1 className="text-xl font-bold text-foreground mt-4 mb-2">{children}</h1>,
              h2: ({ children }) => <h2 className="text-lg font-semibold text-foreground mt-4 mb-2">{children}</h2>,
              h3: ({ children }) => <h3 className="text-base font-medium text-foreground mt-3 mb-1">{children}</h3>,
              p: ({ children }) => <p className="text-muted-foreground mb-3 leading-relaxed">{children}</p>,
              ul: ({ children }) => <ul className="list-disc list-inside space-y-1 mb-3 text-muted-foreground">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal list-inside space-y-1 mb-3 text-muted-foreground">{children}</ol>,
              li: ({ children }) => <li className="text-muted-foreground">{children}</li>,
              strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
              em: ({ children }) => <em className="italic text-primary">{children}</em>,
              code: ({ children }) => (
                <code className="px-1.5 py-0.5 rounded bg-secondary text-primary font-mono text-xs">
                  {children}
                </code>
              ),
              blockquote: ({ children }) => (
                <blockquote className="border-l-2 border-primary pl-4 italic text-muted-foreground my-3">
                  {children}
                </blockquote>
              ),
            }}
          >
            {insights}
          </ReactMarkdown>
        </div>
      </CardContent>
    </Card>
  );
}
