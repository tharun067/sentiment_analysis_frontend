import { useState } from 'react';
import { X, TrendingUp, Zap, Brain, Cpu } from 'lucide-react';
import { api, type AnalysisMode } from '../services/api';
import type { TimeRange, SentimentDistribution, CompetitorTrendPoint } from '../types';
import { CompetitorLineChart } from './charts/CompetitorLineChart';
import { BarChart } from './charts/BarChart';
import { ChartSkeleton } from './SkeletonLoader';
import { LoadingSpinner } from './LoadingSpinner';

interface CompetitorAnalysisProps {
  onShowToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function CompetitorAnalysis({ onShowToast }: CompetitorAnalysisProps) {
  const [inputValue, setInputValue] = useState('');
  const [products, setProducts] = useState<string[]>([]);
  const [timeRange, setTimeRange] = useState<TimeRange>('24h');
  const [analysisMode, setAnalysisMode] = useState<AnalysisMode>('hybrid');

  const [trendData, setTrendData] = useState<CompetitorTrendPoint[] | null>(null);
  const [distributionData, setDistributionData] = useState<Record<string, SentimentDistribution>>({});
  const [loading, setLoading] = useState(false);
  const [distributionLoading, setDistributionLoading] = useState(false);

  const addProduct = () => {
    const trimmedValue = inputValue.trim();
    if (!trimmedValue) {
      onShowToast('error', 'Please enter a product name');
      return;
    }

    if (products.includes(trimmedValue)) {
      onShowToast('error', 'Product already added');
      return;
    }

    setProducts([...products, trimmedValue]);
    setInputValue('');
  };

  const removeProduct = (product: string) => {
    setProducts(products.filter((p) => p !== product));
  };

  const compareCompetitors = async () => {
    if (products.length < 2) {
      onShowToast('error', 'Please add at least 2 products to compare');
      return;
    }

    setLoading(true);
    setDistributionLoading(true);

    try {
      const trendResponse = await api.compareCompetitors({
        Products: products,
        time_range: timeRange
      }, analysisMode);
      
      // Transform the data to the format expected by CompetitorLineChart
      // Group by timestamp and calculate sentiment scores
      const timestampMap = new Map<string, any>();
      
      trendResponse.comparison.forEach((productData: any) => {
        productData.trends.forEach((trend: any) => {
          const timestamp = trend.timestamp;
          if (!timestampMap.has(timestamp)) {
            timestampMap.set(timestamp, { timestamp });
          }
          
          const point = timestampMap.get(timestamp);
          // Calculate sentiment score: positive - negative (neutral doesn't affect score)
          const sentimentScore = (trend.positive || 0) - (trend.negative || 0);
          point[productData.product_name] = sentimentScore;
        });
      });
      
      // Convert map to array and sort by timestamp
      const transformedData = Array.from(timestampMap.values()).sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
      
      console.log('Transformed Data:', transformedData);
      setTrendData(transformedData);

      const distributionPromises = products.map(async (product) => {
        const data = await api.getDistribution(product, timeRange);
        return { product, data };
      });

      const distributions = await Promise.all(distributionPromises);
      const distributionMap: Record<string, SentimentDistribution> = {};
      distributions.forEach(({ product, data }) => {
        distributionMap[product] = data;
      });
      setDistributionData(distributionMap);

      onShowToast('success', 'Comparison complete');
    } catch (error) {
      onShowToast('error', 'Failed to compare competitors');
      console.error('Comparison error:', error);
    } finally {
      setLoading(false);
      setDistributionLoading(false);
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
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h2 className="text-xl font-semibold text-white mb-4">Compare Competitors</h2>

        <div className="space-y-4">
          <div className="flex gap-3">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addProduct();
                }
              }}
              placeholder="Enter product name and press Enter..."
              className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as TimeRange)}
              className="px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="24h">24 Hours</option>
              <option value="7d">7 Days</option>
            </select>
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
            </button>
          </div>

          {products.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {products.map((product) => (
                <div
                  key={product}
                  className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg"
                >
                  <span className="text-sm font-medium">{product}</span>
                  <button
                    onClick={() => removeProduct(product)}
                    className="hover:bg-blue-700 rounded-full p-0.5 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={async () => {
                if (products.length < 2) {
                  onShowToast('error', 'Please add at least 2 products to compare');
                  return;
                }
                setDistributionLoading(true);
                try {
                  const distributionPromises = products.map(async (product) => {
                    const dist = await api.getDistribution(product, timeRange);
                    return { product, dist };
                  });
                  const results = await Promise.all(distributionPromises);
                  const newDistributionData: Record<string, SentimentDistribution> = {};
                  results.forEach(({ product, dist }) => {
                    newDistributionData[product] = dist;
                  });
                  setDistributionData(newDistributionData);
                  onShowToast('success', 'Sentiment distribution loaded');
                } catch (error) {
                  onShowToast('error', 'Failed to load sentiment distribution');
                  console.error('Distribution error:', error);
                } finally {
                  setDistributionLoading(false);
                }
              }}
              disabled={distributionLoading || products.length < 2}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {distributionLoading ? (
                <>
                  <LoadingSpinner size="sm" />
                  Loading...
                </>
              ) : (
                <>
                  <TrendingUp className="w-5 h-5" />
                  Current Distribution
                </>
              )}
            </button>

            <button
              onClick={compareCompetitors}
              disabled={loading || products.length < 2}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" />
                  Comparing...
                </>
              ) : (
                <>
                  <TrendingUp className="w-5 h-5" />
                  Trends Comparison
                </>
              )}
            </button>
          </div>

          {products.length < 2 && products.length > 0 && (
            <p className="text-sm text-amber-400 text-center">
              Add at least one more product to enable comparison
            </p>
          )}
        </div>
      </div>

      {(trendData || loading) && (
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4">Sentiment Trends Comparison</h3>
            <div className="h-96">
              {loading ? (
                <ChartSkeleton />
              ) : trendData ? (
                <CompetitorLineChart data={trendData} products={products} />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  No trend data available
                </div>
              )}
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4">Current Sentiment Distribution</h3>
            <div className="h-96">
              {distributionLoading ? (
                <ChartSkeleton />
              ) : Object.keys(distributionData).length > 0 ? (
                <BarChart data={distributionData} />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  No distribution data available
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}