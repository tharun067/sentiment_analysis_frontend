import { useMemo, useState } from 'react';
import type { SentimentDistribution } from '../../types';

interface BarChartProps {
  data: Record<string, SentimentDistribution>;
}

const SENTIMENT_COLORS = {
  positive: '#28a745',
  negative: '#dc3545',
  neutral: '#6c757d'
};

export function BarChart({ data }: BarChartProps) {
  const [hoveredBar, setHoveredBar] = useState<{ product: string; sentiment: string; value: number } | null>(null);

  const chartData = useMemo(() => {
    const products = Object.keys(data);
    if (products.length === 0) return null;

    const allValues: number[] = [];
    products.forEach((product) => {
      if (data[product]) {
        const { positive = 0, negative = 0, neutral = 0 } = data[product];
        if (typeof positive === 'number' && !isNaN(positive)) allValues.push(positive);
        if (typeof negative === 'number' && !isNaN(negative)) allValues.push(negative);
        if (typeof neutral === 'number' && !isNaN(neutral)) allValues.push(neutral);
      }
    });

    if (allValues.length === 0) return null;

    const maxValue = Math.max(...allValues, 1);

    const padding = { top: 20, right: 40, bottom: 90, left: 50 };
    const width = Math.max(600, products.length * 200);
    const height = 400;
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const groupWidth = chartWidth / products.length;
    const barWidth = groupWidth / 4;

    return {
      products,
      maxValue,
      width,
      height,
      padding,
      chartWidth,
      chartHeight,
      groupWidth,
      barWidth
    };
  }, [data]);

  if (!chartData || chartData.products.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        No data available
      </div>
    );
  }

  const yScale = (value: number) =>
    chartData.padding.top + chartData.chartHeight - (value / chartData.maxValue) * chartData.chartHeight;

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-x-auto">
      <svg
        viewBox={`0 0 ${chartData.width} ${chartData.height}`}
        className="min-w-full h-auto"
      >
        <line
          x1={chartData.padding.left}
          y1={chartData.padding.top + chartData.chartHeight}
          x2={chartData.padding.left + chartData.chartWidth}
          y2={chartData.padding.top + chartData.chartHeight}
          stroke="#4b5563"
          strokeWidth="2"
        />
        <line
          x1={chartData.padding.left}
          y1={chartData.padding.top}
          x2={chartData.padding.left}
          y2={chartData.padding.top + chartData.chartHeight}
          stroke="#4b5563"
          strokeWidth="2"
        />

        {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
          const y = chartData.padding.top + chartData.chartHeight * (1 - tick);
          const value = Math.round(chartData.maxValue * tick);
          return (
            <g key={tick}>
              <line
                x1={chartData.padding.left}
                y1={y}
                x2={chartData.padding.left + chartData.chartWidth}
                y2={y}
                stroke="#374151"
                strokeWidth="1"
                strokeDasharray="4"
              />
              <text
                x={chartData.padding.left - 10}
                y={y + 4}
                textAnchor="end"
                className="text-xs fill-gray-400"
              >
                {value}
              </text>
            </g>
          );
        })}

        {chartData.products.map((product, productIndex) => {
          const groupX = chartData.padding.left + productIndex * chartData.groupWidth;
          const centerX = groupX + chartData.groupWidth / 2;

          const productData = data[product] || { positive: 0, negative: 0, neutral: 0 };
          const sentiments = [
            { key: 'positive', value: productData.positive || 0, color: SENTIMENT_COLORS.positive },
            { key: 'negative', value: productData.negative || 0, color: SENTIMENT_COLORS.negative },
            { key: 'neutral', value: productData.neutral || 0, color: SENTIMENT_COLORS.neutral }
          ];

          return (
            <g key={product}>
              {sentiments.map((sentiment, sentimentIndex) => {
                const value = typeof sentiment.value === 'number' && !isNaN(sentiment.value) ? sentiment.value : 0;
                const barX = centerX - (chartData.barWidth * 1.5) + sentimentIndex * chartData.barWidth;
                const barY = yScale(value);
                const barHeight = chartData.padding.top + chartData.chartHeight - barY;

                return (
                  <rect
                    key={sentiment.key}
                    x={barX}
                    y={barY}
                    width={chartData.barWidth}
                    height={barHeight}
                    fill={sentiment.color}
                    className="cursor-pointer hover:opacity-80 transition-opacity"
                    onMouseEnter={() => setHoveredBar({ product, sentiment: sentiment.key, value })}
                    onMouseLeave={() => setHoveredBar(null)}
                  />
                );
              })}

              {product.length > 12 ? (
                <>
                  <text
                    x={centerX}
                    y={chartData.padding.top + chartData.chartHeight + 18}
                    textAnchor="middle"
                    className="text-xs fill-gray-300 font-medium"
                  >
                    {product.substring(0, 12)}
                  </text>
                  <text
                    x={centerX}
                    y={chartData.padding.top + chartData.chartHeight + 32}
                    textAnchor="middle"
                    className="text-xs fill-gray-300 font-medium"
                  >
                    {product.substring(12, 24)}{product.length > 24 ? '...' : ''}
                  </text>
                </>
              ) : (
                <text
                  x={centerX}
                  y={chartData.padding.top + chartData.chartHeight + 20}
                  textAnchor="middle"
                  className="text-xs fill-gray-300 font-medium"
                >
                  {product}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {hoveredBar && (
        <div className="fixed bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm pointer-events-none z-50 transform -translate-x-1/2 -translate-y-full">
          <div className="font-medium text-gray-200">{hoveredBar.product}</div>
          <div className="text-xs capitalize text-gray-400">
            {hoveredBar.sentiment}: {hoveredBar.value}
          </div>
        </div>
      )}

      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-6">
        {Object.entries(SENTIMENT_COLORS).map(([sentiment, color]) => (
          <div key={sentiment} className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: color }} />
            <span className="text-xs text-gray-300 capitalize">{sentiment}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
