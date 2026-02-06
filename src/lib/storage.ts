import { AnalysisResult } from "@/types/analysis";

const STORAGE_KEY = 'insight_forge_analysis';
const EXPIRY_MINUTES = 5;

interface StoredAnalysis {
  result: AnalysisResult;
  fileName: string;
  timestamp: number;
}

export const storage = {
  /**
   * Save analysis result to localStorage with current timestamp
   */
  save(result: AnalysisResult, fileName: string): void {
    try {
      const data: StoredAnalysis = {
        result,
        fileName,
        timestamp: Date.now(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      console.log('💾 Analysis saved to localStorage');
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
      // If storage is full, clear it and try again
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        this.clear();
      }
    }
  },

  /**
   * Load analysis result from localStorage if not expired
   * Returns null if expired or not found
   */
  load(): { result: AnalysisResult; fileName: string } | null {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return null;

      const data: StoredAnalysis = JSON.parse(stored);
      const now = Date.now();
      const ageMinutes = (now - data.timestamp) / 1000 / 60;

      // Check if expired
      if (ageMinutes > EXPIRY_MINUTES) {
        console.log(`⏰ Analysis expired (${ageMinutes.toFixed(1)} mins old)`);
        this.clear();
        return null;
      }

      console.log(`✅ Loaded analysis from localStorage (${ageMinutes.toFixed(1)} mins old)`);
      return {
        result: data.result,
        fileName: data.fileName,
      };
    } catch (error) {
      console.error('Failed to load from localStorage:', error);
      this.clear();
      return null;
    }
  },

  /**
   * Clear stored analysis
   */
  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
    console.log('🗑️ Cleared localStorage');
  },

  /**
   * Check if stored data exists and is valid (not expired)
   */
  hasValidData(): boolean {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return false;

    try {
      const data: StoredAnalysis = JSON.parse(stored);
      const ageMinutes = (Date.now() - data.timestamp) / 1000 / 60;
      return ageMinutes <= EXPIRY_MINUTES;
    } catch {
      return false;
    }
  },
};
