import { useState, useEffect } from 'react';
import { Search, Trash2, RefreshCw, Sparkles, Zap, Brain, Cpu } from 'lucide-react';
import { api, type AnalysisMode } from '../services/api';
import type { TimeRange, SentimentDistribution, TrendDataPoint, AISummary, WordCloudItem, FeedItem } from '../types';
import { DonutChart } from './charts/DonutChart';
import { LineChart } from './charts/LineChart';
import { WordCloud } from './charts/WordCloud';
import { ChartSkeleton } from './SkeletonLoader';
import { LoadingSpinner } from './LoadingSpinner';

interface MainDashboardProps {
  onShowToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function MainDashboard({ onShowToast }: MainDashboardProps) {
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisMode, setAnalysisMode] = useState<AnalysisMode>('hybrid');

  const [distributionData, setDistributionData] = useState<SentimentDistribution | null>(null);
  const [distributionLoading, setDistributionLoading] = useState(false);
  const [distributionTimeRange, setDistributionTimeRange] = useState<TimeRange>('24h');

  const [trendsData, setTrendsData] = useState<TrendDataPoint[] | null>(null);
  const [trendsLoading, setTrendsLoading] = useState(false);
  const [trendsTimeRange, setTrendsTimeRange] = useState<TimeRange>('24h');

  const [summaryData, setSummaryData] = useState<AISummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryGenerated, setSummaryGenerated] = useState(false);

  const [wordCloudData, setWordCloudData] = useState<WordCloudItem[] | null>(null);
  const [wordCloudLoading, setWordCloudLoading] = useState(false);
  const [wordCloudTimeRange, setWordCloudTimeRange] = useState<TimeRange>('24h');

  const [feedData, setFeedData] = useState<FeedItem[] | null>(null);
  const [feedLoading, setFeedLoading] = useState(false);

  const startAnalysis = async () => {
    if (!query.trim()) {
      onShowToast('error', 'Please enter a query');
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await api.startAnalysis(query.trim(), analysisMode);
      onShowToast('info', response.message);
      setActiveQuery(query.trim());
      setSummaryGenerated(false);
      loadAllData(query.trim());
    } catch (error) {
      onShowToast('error', 'Failed to start analysis');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearData = async () => {
    if (!activeQuery) {
      onShowToast('error', 'No active query to clear');
      return;
    }

    try {
      await api.deleteData(activeQuery);
      onShowToast('success', 'Data cleared successfully');
      setActiveQuery('');
      setQuery('');
      setDistributionData(null);
      setTrendsData(null);
      setSummaryData(null);
      setWordCloudData(null);
      setFeedData(null);
      setSummaryGenerated(false);
    } catch (error) {
      onShowToast('error', 'Failed to clear data');
    }
  };

  const loadAllData = (q: string) => {
    loadDistribution(q, distributionTimeRange);
    loadTrends(q, trendsTimeRange);
    loadWordCloud(q, wordCloudTimeRange);
    loadFeed(q);
  };

  const loadDistribution = async (q: string, timeRange: TimeRange) => {
    setDistributionLoading(true);
    try {
      const data = await api.getDistribution(q, timeRange);
      setDistributionData(data);
    } catch (error) {
      onShowToast('error', 'Failed to load distribution data');
    } finally {
      setDistributionLoading(false);
    }
  };

  const loadTrends = async (q: string, timeRange: TimeRange) => {
    setTrendsLoading(true);
    try {
      const data = await api.getTrends(q, timeRange);
      setTrendsData(data);
    } catch (error) {
      onShowToast('error', 'Failed to load trends data');
    } finally {
      setTrendsLoading(false);
    }
  };

  const loadSummary = async () => {
    if (!activeQuery) return;

    setSummaryLoading(true);
    try {
      const data = await api.getSummary(activeQuery);
      setSummaryData(data);
      setSummaryGenerated(true);
    } catch (error) {
      onShowToast('error', 'Failed to generate summary');
    } finally {
      setSummaryLoading(false);
    }
  };

  const loadWordCloud = async (q: string, timeRange: TimeRange) => {
    setWordCloudLoading(true);
    try {
      const data = await api.getWordCloud(q, timeRange);
      setWordCloudData(data);
    } catch (error) {
      onShowToast('error', 'Failed to load word cloud data');
    } finally {
      setWordCloudLoading(false);
    }
  };

  const loadFeed = async (q: string) => {
    setFeedLoading(true);
    try {
      const data = await api.getFeed(q);
      setFeedData(data);
    } catch (error) {
      onShowToast('error', 'Failed to load feed data');
    } finally {
      setFeedLoading(false);
    }
  };

  useEffect(() => {
    if (activeQuery) {
      loadDistribution(activeQuery, distributionTimeRange);
    }
  }, [distributionTimeRange]);

  useEffect(() => {
    if (activeQuery) {
      loadTrends(activeQuery, trendsTimeRange);
    }
  }, [trendsTimeRange]);

  useEffect(() => {
    if (activeQuery) {
      loadWordCloud(activeQuery, wordCloudTimeRange);
    }
  }, [wordCloudTimeRange]);

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hours ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} days ago`;
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'border-green-500 bg-green-500/10';
      case 'negative': return 'border-red-500 bg-red-500/10';
      case 'neutral': return 'border-gray-500 bg-gray-500/10';
      default: return 'border-gray-500 bg-gray-500/10';
    }
  };

  const getSentimentBadgeColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'bg-green-600 text-green-100';
      case 'negative': return 'bg-red-600 text-red-100';
      case 'neutral': return 'bg-gray-600 text-gray-100';
      default: return 'bg-gray-600 text-gray-100';
    }
  };

  const getModeIcon = (mode: AnalysisMode) => {
    switch (mode) {
      case 'hybrid': return <Zap className="w-4 h-4" />;
      case 'llm': return <Brain className="w-4 h-4" />;
      case 'transformers': return <Cpu className="w-4 h-4" />;
    }
  };

  const getModeColor = (mode: AnalysisMode) => {
    switch (mode) {
      case 'hybrid': return 'border-blue-500 bg-blue-500/20 text-blue-300';
      case 'llm': return 'border-purple-500 bg-purple-500/20 text-purple-300';
      case 'transformers': return 'border-green-500 bg-green-500/20 text-green-300';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
        <div className="flex gap-3 items-start">
          <div className="flex-1 space-y-3">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && startAnalysis()}
                placeholder="Enter a query to analyze sentiment..."
                className="w-full pl-12 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setAnalysisMode('hybrid')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all text-sm font-medium ${
                  analysisMode === 'hybrid'
                    ? getModeColor('hybrid')
                    : 'border-gray-600 bg-gray-700 text-gray-400 hover:border-gray-500'
                }`}
              >
                {getModeIcon('hybrid')}
                <span>Hybrid</span>
                <span className="text-xs opacity-75">(Recommended)</span>
              </button>
              <button
                onClick={() => setAnalysisMode('transformers')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all text-sm font-medium ${
                  analysisMode === 'transformers'
                    ? getModeColor('transformers')
                    : 'border-gray-600 bg-gray-700 text-gray-400 hover:border-gray-500'
                }`}
              >
                {getModeIcon('transformers')}
                <span>Fast</span>
                <span className="text-xs opacity-75">(Local)</span>
              </button>
              <button
                onClick={() => setAnalysisMode('llm')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all text-sm font-medium ${
                  analysisMode === 'llm'
                    ? getModeColor('llm')
                    : 'border-gray-600 bg-gray-700 text-gray-400 hover:border-gray-500'
                }`}
              >
                {getModeIcon('llm')}
                <span>Detailed</span>
                <span className="text-xs opacity-75">(Full LLM)</span>
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={startAnalysis}
              disabled={isAnalyzing}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center gap-2 h-fit"
            >
              {isAnalyzing ? (
                <>
                  <LoadingSpinner size="sm" />
                  Analyzing...
                </>
              ) : (
                'Start Analysis'
              )}
            </button>
            {activeQuery && (
              <button
                onClick={clearData}
                className="p-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors h-fit"
                title="Clear data"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {activeQuery && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Sentiment Distribution</h3>
              <select
                value={distributionTimeRange}
                onChange={(e) => setDistributionTimeRange(e.target.value as TimeRange)}
                className="px-3 py-1 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="1h">1 Hour</option>
                <option value="24h">24 Hours</option>
                <option value="7d">7 Days</option>
              </select>
            </div>
            <div className="h-80">
              {distributionLoading ? (
                <ChartSkeleton />
              ) : distributionData ? (
                <DonutChart data={distributionData} />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  No data available
                </div>
              )}
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Sentiment Over Time</h3>
              <select
                value={trendsTimeRange}
                onChange={(e) => setTrendsTimeRange(e.target.value as TimeRange)}
                className="px-3 py-1 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="1h">1 Hour</option>
                <option value="24h">24 Hours</option>
                <option value="7d">7 Days</option>
              </select>
            </div>
            <div className="h-80">
              {trendsLoading ? (
                <ChartSkeleton />
              ) : trendsData ? (
                <LineChart data={trendsData} />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  No data available
                </div>
              )}
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">AI Summaries</h3>
              <button
                onClick={loadSummary}
                disabled={summaryLoading}
                className="flex items-center gap-2 px-3 py-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white text-sm rounded transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Generate Summary
              </button>
            </div>
            <div className="min-h-[200px]">
              {summaryLoading ? (
                <div className="flex items-center justify-center h-full py-12">
                  <LoadingSpinner size="lg" />
                </div>
              ) : summaryGenerated && summaryData ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-green-900/20 border-2 border-green-600 rounded-lg p-4">
                    <h4 className="text-lg font-semibold text-green-400 mb-3">Positive Insights</h4>
                    <p className="text-gray-200 mb-4">{summaryData.positive_summary.overview}</p>
                    <ul className="space-y-2">
                      {summaryData.positive_summary.keyInsights.map((insight, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-green-400 mt-1">•</span>
                          <span className="text-gray-300 text-sm">{insight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-red-900/20 border-2 border-red-600 rounded-lg p-4">
                    <h4 className="text-lg font-semibold text-red-400 mb-3">Negative Insights</h4>
                    <p className="text-gray-200 mb-4">{summaryData.negative_summary.overview}</p>
                    <ul className="space-y-2">
                      {summaryData.negative_summary.keyInsights.map((insight, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-red-400 mt-1">•</span>
                          <span className="text-gray-300 text-sm">{insight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full py-12 text-gray-400">
                  Click 'Generate Summary' to create AI summaries
                </div>
              )}
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Key Topics</h3>
              <select
                value={wordCloudTimeRange}
                onChange={(e) => setWordCloudTimeRange(e.target.value as TimeRange)}
                className="px-3 py-1 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="1h">1 Hour</option>
                <option value="24h">24 Hours</option>
                <option value="7d">7 Days</option>
              </select>
            </div>
            <div className="h-80">
              {wordCloudLoading ? (
                <ChartSkeleton />
              ) : wordCloudData ? (
                <WordCloud data={wordCloudData} />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  No topics available
                </div>
              )}
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Recent Mentions</h3>
              <button
                onClick={() => loadFeed(activeQuery)}
                disabled={feedLoading}
                className="p-1 text-gray-400 hover:text-white transition-colors"
                title="Refresh feed"
              >
                <RefreshCw className={`w-4 h-4 ${feedLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
            <div className="h-80 overflow-y-auto space-y-3">
              {feedLoading && !feedData ? (
                <LoadingSpinner />
              ) : feedData && feedData.length > 0 ? (
                feedData.map((item, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border-l-4 ${getSentimentColor(item.sentiment)} transition-all hover:scale-[1.02]`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className={`text-xs px-2 py-1 rounded font-medium ${getSentimentBadgeColor(item.sentiment)}`}>
                        {item.sentiment}
                      </span>
                      <span className="text-xs text-gray-400">{item.source}</span>
                    </div>
                    <p className="text-sm text-gray-200 mb-2">{item.text}</p>
                    <span className="text-xs text-gray-500">{formatTimestamp(item.timestamp)}</span>
                  </div>
                ))
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  No mentions available
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
