import type {
  SentimentDistribution,
  TrendDataPoint,
  AISummary,
  WordCloudItem,
  FeedItem,
  CompareRequest,
  CompetitorTrendPoint,
  TimeRange
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export type AnalysisMode = 'hybrid' | 'transformers' | 'llm';

export const api = {
  async startAnalysis(query: string, mode: AnalysisMode = 'hybrid'): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/api/start_analysis?mode=${mode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });

    if (!response.ok) {
      throw new Error('Failed to start analysis');
    }

    return response.json();
  },

  async deleteData(query: string, days: number = 30): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/api/delete_data/${encodeURIComponent(query)}?days=${days}`, {
      method: 'POST'
    });

    if (!response.ok) {
      throw new Error('Failed to delete data');
    }

    return response.json();
  },

  async getDistribution(query: string, timeRange: TimeRange): Promise<SentimentDistribution> {
    const response = await fetch(
      `${API_BASE_URL}/api/distribution/${encodeURIComponent(query)}?time_range=${timeRange}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch distribution data');
    }

    return response.json();
  },

  async getTrends(query: string, timeRange: TimeRange): Promise<TrendDataPoint[]> {
    const response = await fetch(
      `${API_BASE_URL}/api/trends/${encodeURIComponent(query)}?time_range=${timeRange}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch trends data');
    }

    return response.json();
  },

  async getSummary(query: string, sampleSize: number = 25, timeRange: TimeRange = '24h'): Promise<AISummary> {
    const response = await fetch(
      `${API_BASE_URL}/api/summary/${encodeURIComponent(query)}?sample_size=${sampleSize}&time_range=${timeRange}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch summary');
    }

    return response.json();
  },

  async getWordCloud(query: string, timeRange: TimeRange): Promise<WordCloudItem[]> {
    const response = await fetch(
      `${API_BASE_URL}/api/wordcloud/${encodeURIComponent(query)}?time_range=${timeRange}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch word cloud data');
    }

    return response.json();
  },

  async getFeed(query: string, limit: number = 50): Promise<FeedItem[]> {
    const response = await fetch(
      `${API_BASE_URL}/api/feed/${encodeURIComponent(query)}?limit=${limit}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch feed data');
    }

    return response.json();
  },

  async compareCompetitors(request: CompareRequest, mode: AnalysisMode = 'hybrid'): Promise<{ comparison: CompetitorTrendPoint[] }> {
    const response = await fetch(`${API_BASE_URL}/api/compare_competitors?mode=${mode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    });

    if (!response.ok) {
      throw new Error('Failed to compare competitors');
    }

    return response.json();
  },

  async getHealth(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/api/health`);

    if (!response.ok) {
      throw new Error('Failed to fetch health status');
    }

    return response.json();
  }
};
