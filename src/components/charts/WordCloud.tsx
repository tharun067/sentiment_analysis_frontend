import { useMemo } from 'react';
import type { WordCloudItem } from '../../types';

interface WordCloudProps {
  data: WordCloudItem[];
}

export function WordCloud({ data }: WordCloudProps) {
  const words = useMemo(() => {
    if (!data || data.length === 0) return [];

    const maxValue = Math.max(...data.map((item) => item.value));
    const minValue = Math.min(...data.map((item) => item.value));
    const range = maxValue - minValue || 1;

    return data.map((item) => {
      const normalizedValue = (item.value - minValue) / range;
      const fontSize = 12 + normalizedValue * 48;
      const opacity = 0.5 + normalizedValue * 0.5;

      return {
        ...item,
        fontSize,
        opacity
      };
    });
  }, [data]);

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        No topics available
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-4 p-6 h-full overflow-auto">
      {words.map((word, index) => (
        <div
          key={index}
          className="transition-transform hover:scale-110 cursor-pointer group relative"
          style={{
            fontSize: `${word.fontSize}px`,
            opacity: word.opacity,
            color: `hsl(${(index * 137.5) % 360}, 70%, 60%)`
          }}
        >
          <span className="font-semibold">{word.text}</span>
          <div className="absolute hidden group-hover:block bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs text-white whitespace-nowrap -top-8 left-1/2 transform -translate-x-1/2 z-10">
            Count: {word.value}
          </div>
        </div>
      ))}
    </div>
  );
}
