import { useMemo, useState } from 'react';
import type { TrendDataPoint } from '../../types';

interface LineChartProps {
  data: TrendDataPoint[];
}

const SENTIMENT_COLORS = {
  positive: '#28a745',
  negative: '#dc3545',
  neutral: '#6c757d'
};

export function LineChart({ data }: LineChartProps) {
  const [hoveredPoint, setHoveredPoint] = useState<{ x: number; y: number; data: any } | null>(null);

  const chartData = useMemo(() => {
    if (!data || data.length === 0) return null;

    const maxValue = Math.max(
      ...data.flatMap((d) => [d.positive, d.negative, d.neutral])
    );

    const padding = { top: 20, right: 40, bottom: 40, left: 50 };
    const width = 800;
    const height = 400;
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const xScale = (index: number) =>
      padding.left + (index / (data.length - 1)) * chartWidth;
    const yScale = (value: number) =>
      padding.top + chartHeight - (value / maxValue) * chartHeight;

    const createPath = (key: 'positive' | 'negative' | 'neutral') => {
      return data
        .map((d, i) => {
          const x = xScale(i);
          const y = yScale(d[key]);
          return i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`;
        })
        .join(' ');
    };

    const createAreaPath = (key: 'positive' | 'negative' | 'neutral') => {
      const linePath = createPath(key);
      const lastX = xScale(data.length - 1);
      const baseY = padding.top + chartHeight;
      const firstX = xScale(0);
      return `${linePath} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`;
    };

    return {
      width,
      height,
      padding,
      chartWidth,
      chartHeight,
      maxValue,
      xScale,
      yScale,
      createPath,
      createAreaPath
    };
  }, [data]);

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        No data available
      </div>
    );
  }

  if (!chartData) return null;

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <svg
        viewBox={`0 0 ${chartData.width} ${chartData.height}`}
        className="max-w-full h-auto"
      >
        <defs>
          <linearGradient id="gradPositive" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={SENTIMENT_COLORS.positive} stopOpacity="0.3" />
            <stop offset="100%" stopColor={SENTIMENT_COLORS.positive} stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="gradNegative" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={SENTIMENT_COLORS.negative} stopOpacity="0.3" />
            <stop offset="100%" stopColor={SENTIMENT_COLORS.negative} stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="gradNeutral" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={SENTIMENT_COLORS.neutral} stopOpacity="0.3" />
            <stop offset="100%" stopColor={SENTIMENT_COLORS.neutral} stopOpacity="0.05" />
          </linearGradient>
        </defs>

        <line
          x1={chartData.padding.left}
          y1={chartData.padding.top + chartData.chartHeight}
          x2={chartData.padding.left + chartData.chartWidth}
          y2={chartData.padding.top + chartData.chartHeight}
          stroke="#4b5563"
          strokeWidth="1"
        />
        <line
          x1={chartData.padding.left}
          y1={chartData.padding.top}
          x2={chartData.padding.left}
          y2={chartData.padding.top + chartData.chartHeight}
          stroke="#4b5563"
          strokeWidth="1"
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

        <path
          d={chartData.createAreaPath('positive')}
          fill="url(#gradPositive)"
        />
        <path
          d={chartData.createAreaPath('negative')}
          fill="url(#gradNegative)"
        />
        <path
          d={chartData.createAreaPath('neutral')}
          fill="url(#gradNeutral)"
        />

        <path
          d={chartData.createPath('positive')}
          fill="none"
          stroke={SENTIMENT_COLORS.positive}
          strokeWidth="2"
        />
        <path
          d={chartData.createPath('negative')}
          fill="none"
          stroke={SENTIMENT_COLORS.negative}
          strokeWidth="2"
        />
        <path
          d={chartData.createPath('neutral')}
          fill="none"
          stroke={SENTIMENT_COLORS.neutral}
          strokeWidth="2"
        />

        {data.map((point, index) => {
          const x = chartData.xScale(index);
          return (
            <g key={index}>
              {(['positive', 'negative', 'neutral'] as const).map((sentiment) => {
                const y = chartData.yScale(point[sentiment]);
                return (
                  <circle
                    key={sentiment}
                    cx={x}
                    cy={y}
                    r="4"
                    fill={SENTIMENT_COLORS[sentiment]}
                    className="cursor-pointer hover:r-6 transition-all"
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setHoveredPoint({
                        x: rect.left,
                        y: rect.top,
                        data: { timestamp: point.timestamp, sentiment, value: point[sentiment] }
                      });
                    }}
                    onMouseLeave={() => setHoveredPoint(null)}
                  />
                );
              })}
            </g>
          );
        })}

        {data.map((point, index) => {
          if (index % Math.ceil(data.length / 6) !== 0) return null;
          const x = chartData.xScale(index);
          const y = chartData.padding.top + chartData.chartHeight;
          return (
            <text
              key={index}
              x={x}
              y={y + 20}
              textAnchor="middle"
              className="text-xs fill-gray-400"
            >
              {formatTimestamp(point.timestamp)}
            </text>
          );
        })}
      </svg>

      {hoveredPoint && (
        <div
          className="fixed bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm pointer-events-none z-50"
          style={{
            left: `${hoveredPoint.x}px`,
            top: `${hoveredPoint.y - 60}px`
          }}
        >
          <div className="font-medium capitalize text-gray-200">
            {hoveredPoint.data.sentiment}: {hoveredPoint.data.value}
          </div>
          <div className="text-xs text-gray-400">
            {formatTimestamp(hoveredPoint.data.timestamp)}
          </div>
        </div>
      )}
    </div>
  );
}
