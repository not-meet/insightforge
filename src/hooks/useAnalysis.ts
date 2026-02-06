import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { AnalysisResult } from '@/types/analysis';
import { toast } from 'sonner';
import { storage } from '@/lib/storage';

export function useAnalysis() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(() => {
    // Try to load from storage on initialization
    const stored = storage.load();
    if (stored) {
      // Show a toast to inform user data was restored
      setTimeout(() => {
        toast.success('Previous analysis restored', {
          description: `Loaded data for "${stored.fileName}"`,
        });
      }, 500);
      return stored.result;
    }
    return null;
  });
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>(() => {
    // Restore fileName from storage
    const stored = storage.load();
    return stored?.fileName || '';
  });

  // Save to localStorage whenever result changes
  useEffect(() => {
    if (result && fileName) {
      storage.save(result, fileName);
    }
  }, [result, fileName]);

  const analyzeFile = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    setFileName(file.name);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const { data, error: fnError } = await supabase.functions.invoke('analyze', {
        body: formData,
      });

      if (fnError) {
        throw new Error(fnError.message);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      const analysisResult = data as AnalysisResult;
      setResult(analysisResult);

      // Save to localStorage (will happen via useEffect above)

      toast.success('Analysis complete!', {
        description: `Processed ${data.metrics.totalRows} rows with ${data.metrics.uniqueProducts} unique products.`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to analyze file';
      setError(message);
      setFileName(''); // Clear fileName on error
      toast.error('Analysis failed', { description: message });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setFileName('');
    storage.clear();

    toast.info('Analysis cleared', {
      description: 'Ready for new data upload',
    });
  }, []);

  return {
    isLoading,
    result,
    error,
    fileName,
    analyzeFile,
    reset,
  };
}
