'use client';

import React from 'react';

// 1. Organic Green & Bronze SVG Line Chart for History Trends
interface LineChartProps {
  data: { date: string; value: number }[];
  height?: number;
}

export function LineChart({ data, height = 200 }: LineChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-stone-400 text-sm font-semibold">
        No historical records observed.
      </div>
    );
  }

  const padding = 40;
  const chartWidth = 500;
  const chartHeight = height;
  const points = data.map((d) => d.value);
  const minVal = 0;
  const maxVal = 100;

  const pointsCount = points.length;
  
  // Calculate SVG Coordinates
  const getCoordinates = () => {
    return points.map((val, index) => {
      const x = padding + (index / Math.max(1, pointsCount - 1)) * (chartWidth - padding * 2);
      const y = chartHeight - padding - (val / 100) * (chartHeight - padding * 2);
      return { x, y };
    });
  };

  const coords = getCoordinates();
  const pathD = coords.reduce((acc, c, idx) => {
    return idx === 0 ? `M ${c.x} ${c.y}` : `${acc} L ${c.x} ${c.y}`;
  }, '');

  // Fill area under line
  const fillD = coords.length > 0 
    ? `${pathD} L ${coords[coords.length - 1].x} ${chartHeight - padding} L ${coords[0].x} ${chartHeight - padding} Z`
    : '';

  return (
    <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full">
      <defs>
        <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f766e" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0f766e" stopOpacity="0.0" />
        </linearGradient>
      </defs>
      
      {/* Grid Lines */}
      {[0, 25, 50, 75, 100].map((tick) => {
        const y = chartHeight - padding - (tick / 100) * (chartHeight - padding * 2);
        return (
          <g key={tick}>
            <line 
              x1={padding} 
              y1={y} 
              x2={chartWidth - padding} 
              y2={y} 
              stroke="#e7e5e4" 
              strokeWidth="0.75" 
            />
            <text 
              x={padding - 10} 
              y={y + 4} 
              fill="#78716c" 
              fontSize="11" 
              fontWeight="600"
              textAnchor="end"
            >
              {tick}%
            </text>
          </g>
        );
      })}

      {/* Area */}
      {fillD && <path d={fillD} fill="url(#lineGrad)" />}

      {/* Path Line */}
      {pathD && (
        <path 
          d={pathD} 
          fill="none" 
          stroke="#0f766e" 
          strokeWidth="3.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
        />
      )}

      {/* Nodes */}
      {coords.map((c, idx) => (
        <g key={idx} className="group cursor-pointer">
          <circle 
            cx={c.x} 
            cy={c.y} 
            r="5" 
            fill="#fdfbf7" 
            stroke="#b45309" 
            strokeWidth="3.5" 
          />
          <circle 
            cx={c.x} 
            cy={c.y} 
            r="12" 
            fill="#b45309" 
            opacity="0" 
            className="hover:opacity-20 transition-opacity" 
          />
        </g>
      ))}
    </svg>
  );
}

// 2. Bar Chart for Risk Distribution
interface BarChartProps {
  data: Record<string, number>;
}

export function BarChart({ data }: BarChartProps) {
  const categories = Object.keys(data);
  const values = Object.values(data);
  const maxVal = Math.max(...values, 4); // default base height

  const padding = 35;
  const chartWidth = 400;
  const chartHeight = 220;

  const barColorMap: Record<string, string> = {
    'Low': '#10b981',      // Emerald Green
    'Moderate': '#d97706', // Gold Yellow
    'High': '#0f766e',     // Forest Green
    'Critical': '#9f1239'  // Crimson Rose
  };

  return (
    <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full">
      {/* Grid Lines */}
      {[0, 0.5, 1].map((ratio, idx) => {
        const y = padding + ratio * (chartHeight - padding * 2);
        return (
          <line 
            key={idx} 
            x1={padding} 
            y1={y} 
            x2={chartWidth - padding} 
            y2={y} 
            stroke="#e7e5e4" 
            strokeWidth="0.75" 
          />
        );
      })}

      {categories.map((cat, idx) => {
        const val = data[cat] || 0;
        const barWidth = 45;
        const x = padding + 20 + idx * 80;
        const barHeight = (val / maxVal) * (chartHeight - padding * 2);
        const y = chartHeight - padding - barHeight;
        const color = barColorMap[cat] || '#0f766e';

        return (
          <g key={cat}>
            {/* Rect */}
            <rect
              x={x}
              y={y}
              width={barWidth}
              height={Math.max(barHeight, 2)}
              rx="5"
              fill={color}
              className="transition-all duration-350 hover:opacity-90"
            />
            {/* Count Tag */}
            <text
              x={x + barWidth / 2}
              y={y - 8}
              fill="#1c1917"
              fontSize="11"
              fontWeight="bold"
              textAnchor="middle"
            >
              {val}
            </text>
            {/* Label */}
            <text
              x={x + barWidth / 2}
              y={chartHeight - padding + 18}
              fill="#78716c"
              fontSize="11"
              fontWeight="600"
              textAnchor="middle"
            >
              {cat}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// 3. Gauge Risk Score Circle
interface GaugeProps {
  score: number;
  severity: string;
}

export function Gauge({ score, severity }: GaugeProps) {
  const radius = 55;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const colorMap: Record<string, string> = {
    'Low': '#10b981',
    'Moderate': '#d97706',
    'High': '#0f766e',
    'Critical': '#9f1239'
  };
  const color = colorMap[severity] || '#0f766e';

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg className="w-36 h-36 transform -rotate-90">
        {/* Track */}
        <circle
          cx="72"
          cy="72"
          r={radius}
          fill="transparent"
          stroke="#e7e5e4"
          strokeWidth="11"
        />
        {/* Fill */}
        <circle
          cx="72"
          cy="72"
          r={radius}
          fill="transparent"
          stroke={color}
          strokeWidth="11"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      {/* Center text */}
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold text-stone-900">{Math.round(score)}%</span>
        <span className="text-xs uppercase font-extrabold tracking-wider mt-0.5" style={{ color }}>
          {severity}
        </span>
      </div>
    </div>
  );
}
