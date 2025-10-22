import { useMemo } from 'react';
import type { SentimentDistribution } from '../../types';

interface DonutChartProps {
  data: SentimentDistribution;
}

const SENTIMENT_COLORS = {
  positive: '#28a745',
  negative: '#dc3545',
  neutral: '#6c757d'
};

export function DonutChart({ data }: DonutChartProps) {
  const total = data.positive + data.negative + data.neutral;

  const segments = useMemo(() => {
    if (total === 0) return [];

    let cumulativePercent = 0;
    const items = [
      { label: 'Positive', value: data.positive, color: SENTIMENT_COLORS.positive },
      { label: 'Negative', value: data.negative, color: SENTIMENT_COLORS.negative },
      { label: 'Neutral', value: data.neutral, color: SENTIMENT_COLORS.neutral }
    ];

    return items.map((item) => {
      const percent = (item.value / total) * 100;
      const segment = {
        ...item,
        percent,
        offset: cumulativePercent
      };
      cumulativePercent += percent;
      return segment;
    });
  }, [data, total]);

  const createArc = (startPercent: number, endPercent: number) => {
    const start = (startPercent / 100) * 2 * Math.PI - Math.PI / 2;
    const end = (endPercent / 100) * 2 * Math.PI - Math.PI / 2;

    const radius = 80;
    const innerRadius = 50;

    const x1 = 100 + radius * Math.cos(start);
    const y1 = 100 + radius * Math.sin(start);
    const x2 = 100 + radius * Math.cos(end);
    const y2 = 100 + radius * Math.sin(end);

    const x3 = 100 + innerRadius * Math.cos(end);
    const y3 = 100 + innerRadius * Math.sin(end);
    const x4 = 100 + innerRadius * Math.cos(start);
    const y4 = 100 + innerRadius * Math.sin(start);

    const largeArc = endPercent - startPercent > 50 ? 1 : 0;

    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4} Z`;
  };

  if (total === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        No data available
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row items-center justify-center gap-8 h-full py-4">
      <div className="relative group">
        <svg viewBox="0 0 200 200" className="w-64 h-64">
          {segments.map((segment, index) => (
            <g key={segment.label}>
              <path
                d={createArc(segment.offset, segment.offset + segment.percent)}
                fill={segment.color}
                className="transition-opacity hover:opacity-80 cursor-pointer"
              />
              <title>{`${segment.label}: ${segment.value} (${segment.percent.toFixed(1)}%)`}</title>
            </g>
          ))}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <div className="text-3xl font-bold text-white">{total}</div>
          <div className="text-sm text-gray-400">Total</div>
        </div>
      </div>

      <div className="space-y-3">
        {segments.map((segment) => (
          <div key={segment.label} className="flex items-center gap-3">
            <div
              className="w-4 h-4 rounded"
              style={{ backgroundColor: segment.color }}
            />
            <div className="flex-1 min-w-[120px]">
              <div className="text-sm font-medium text-gray-200">{segment.label}</div>
              <div className="text-xs text-gray-400">
                {segment.value} ({segment.percent.toFixed(1)}%)
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
