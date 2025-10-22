import { useMemo, useState } from 'react';
import type { CompetitorTrendPoint } from '../../types';

interface CompetitorLineChartProps {
  data: CompetitorTrendPoint[];
  products: string[];
}

const PRODUCT_COLORS = [
  '#007BFF',
  '#28a745',
  '#dc3545',
  '#ffc107',
  '#17a2b8',
  '#6f42c1',
  '#fd7e14',
  '#20c997'
];

export function CompetitorLineChart({ data, products }: CompetitorLineChartProps) {
  const [hoveredPoint, setHoveredPoint] = useState<any>(null);

  const chartData = useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0 || products.length === 0) return null;

    const allValues: number[] = [];
    data.forEach((point) => {
      products.forEach((product) => {
        const value = point[product];
        if (typeof value === 'number' && !isNaN(value)) {
          allValues.push(value);
        }
      });
    });

    if (allValues.length === 0) return null;

    const maxValue = Math.max(...allValues, 1);

    const padding = { top: 20, right: 40, bottom: 60, left: 50 };
    const width = 900;
    const height = 400;
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const xScale = (index: number) =>
      padding.left + (index / (data.length - 1)) * chartWidth;
    const yScale = (value: number) =>
      padding.top + chartHeight - (value / maxValue) * chartHeight;

    const createPath = (product: string) => {
      return data
        .map((point, i) => {
          const x = xScale(i);
          const y = yScale((point[product] as number) || 0);
          return i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`;
        })
        .join(' ');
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
      createPath
    };
  }, [data, products]);

  if (!data || !Array.isArray(data) || data.length === 0 || products.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        No comparison data available
      </div>
    );
  }

  if (!chartData) return null;

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center gap-4">
      <svg
        viewBox={`0 0 ${chartData.width} ${chartData.height}`}
        className="max-w-full h-auto"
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

        {products.map((product, productIndex) => {
          const color = PRODUCT_COLORS[productIndex % PRODUCT_COLORS.length];
          return (
            <g key={product}>
              <path
                d={chartData.createPath(product)}
                fill="none"
                stroke={color}
                strokeWidth="3"
              />
              {data.map((point, index) => {
                const x = chartData.xScale(index);
                const y = chartData.yScale((point[product] as number) || 0);
                return (
                  <circle
                    key={index}
                    cx={x}
                    cy={y}
                    r="5"
                    fill={color}
                    className="cursor-pointer hover:r-7 transition-all"
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setHoveredPoint({
                        x: rect.left,
                        y: rect.top,
                        data: {
                          timestamp: point.timestamp,
                          product,
                          value: point[product]
                        }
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

      <div className="flex flex-wrap gap-4 justify-center px-4">
        {products.map((product, index) => {
          const color = PRODUCT_COLORS[index % PRODUCT_COLORS.length];
          return (
            <div key={product} className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: color }} />
              <span className="text-sm text-gray-300 font-medium">{product}</span>
            </div>
          );
        })}
      </div>

      {hoveredPoint && (
        <div
          className="fixed bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm pointer-events-none z-50"
          style={{
            left: `${hoveredPoint.x}px`,
            top: `${hoveredPoint.y - 70}px`
          }}
        >
          <div className="font-medium text-gray-200">{hoveredPoint.data.product}</div>
          <div className="text-xs text-gray-400">Value: {hoveredPoint.data.value}</div>
          <div className="text-xs text-gray-400">
            {formatTimestamp(hoveredPoint.data.timestamp)}
          </div>
        </div>
      )}
    </div>
  );
}
