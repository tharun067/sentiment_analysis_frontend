export interface SentimentDistribution {
  positive: number;
  negative: number;
  neutral: number;
}

export interface TrendDataPoint {
  timestamp: string;
  positive: number;
  negative: number;
  neutral: number;
}

export interface SummaryInsight {
  overview: string;
  keyInsights: string[];
}

export interface AISummary {
  positive_summary: SummaryInsight;
  negative_summary: SummaryInsight;
}

export interface WordCloudItem {
  text: string;
  value: number;
}

export interface FeedItem {
  text: string;
  source: string;
  timestamp: string;
  sentiment: 'positive' | 'negative' | 'neutral';
}

export interface CompareRequest {
  Products: string[];
  time_range: string;
}

export interface CompetitorTrendPoint {
  timestamp: string;
  [key: string]: string | number;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export type TimeRange = '1h' | '24h' | '7d';
export type SentimentType = 'positive' | 'negative' | 'neutral';
