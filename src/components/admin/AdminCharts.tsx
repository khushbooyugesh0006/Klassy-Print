import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { formatINR, formatShortINR } from '../../utils/adminHelpers';

export const SparklineSvg: React.FC<{ values: number[]; id: string }> = ({ values, id }) => {
  const safeVals = values.length >= 2 ? values : [0, 0, 0, 0, 0, 0];
  const max = Math.max(...safeVals, 1);
  const min = Math.min(...safeVals, 0);
  const span = Math.max(max - min, 1);

  const width = 200;
  const height = 40;
  const points = safeVals.map((v, i) => {
    const x = (i / Math.max(safeVals.length - 1, 1)) * width;
    const y = height - 6 - ((v - min) / span) * (height - 14);
    return { x, y };
  });

  const linePath = points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-9 overflow-visible" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#spark-${id})`} />
      <path
        d={linePath}
        fill="none"
        stroke="rgba(255,255,255,0.9)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {points.map((pt, idx) => (
        <circle
          key={idx}
          cx={pt.x}
          cy={pt.y}
          r={idx === points.length - 1 ? 3 : 2}
          fill="#ffffff"
          fillOpacity={idx === points.length - 1 ? 1 : 0.75}
        />
      ))}
    </svg>
  );
};

export interface SalesSeriesPoint {
  label: string;
  sales: number;
  profit: number;
}

export const SalesOverviewChart: React.FC<{
  data: SalesSeriesPoint[];
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  onPeriodChange: (p: 'daily' | 'weekly' | 'monthly' | 'yearly') => void;
}> = ({ data, period, onPeriodChange }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 560;
  const height = 220;
  const padLeft = 48;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 30;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const maxVal = Math.max(...data.map((d) => Math.max(d.sales, d.profit)), 100);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(maxVal * r));

  const getCoord = (idx: number, val: number) => {
    const x =
      data.length <= 1
        ? padLeft + chartW / 2
        : padLeft + (idx / (data.length - 1)) * chartW;
    const y = padTop + chartH - (val / Math.max(maxVal, 1)) * chartH;
    return { x, y };
  };

  const salesPts = data.map((d, idx) => getCoord(idx, d.sales));
  const profitPts = data.map((d, idx) => getCoord(idx, d.profit));

  const makeSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    let path = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = ((p0.x + p1.x) / 2).toFixed(1);
      path += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return path;
  };

  const salesLine = makeSmoothPath(salesPts);
  const profitLine = makeSmoothPath(profitPts);
  const salesArea =
    salesPts.length > 0
      ? `${salesLine} L ${salesPts[salesPts.length - 1].x.toFixed(1)} ${(padTop + chartH).toFixed(
          1
        )} L ${salesPts[0].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`
      : '';
  const profitArea =
    profitPts.length > 0
      ? `${profitLine} L ${profitPts[profitPts.length - 1].x.toFixed(1)} ${(padTop + chartH).toFixed(
          1
        )} L ${profitPts[0].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`
      : '';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 flex flex-col justify-between h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="font-bold text-slate-900 text-sm sm:text-base">
            Sales Overview
          </h3>
          <div className="flex items-center gap-4 mt-1 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <span className="w-3 h-1 rounded-full bg-[#2563EB]" />
              Sales (₹)
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <span className="w-3 h-1 rounded-full bg-[#16A34A]" />
              Profit (₹)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-[11px] font-semibold">
          {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPeriodChange(p)}
              className={`px-2.5 py-1 rounded-md capitalize whitespace-nowrap transition-colors ${
                period === p
                  ? 'bg-white text-[#0B1739] shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="relative w-full">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 overflow-visible">
          <defs>
            <linearGradient id="salesGradFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="profitGradFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16A34A" stopOpacity="0.20" />
              <stop offset="100%" stopColor="#16A34A" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {yTicks.map((tick, idx) => {
            const y = padTop + chartH - (tick / Math.max(maxVal, 1)) * chartH;
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] font-medium tabular-nums"
                >
                  {formatShortINR(tick)}
                </text>
              </g>
            );
          })}

          {salesArea && <path d={salesArea} fill="url(#salesGradFill)" />}
          {profitArea && <path d={profitArea} fill="url(#profitGradFill)" />}
          {salesLine && (
            <path d={salesLine} fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
          )}
          {profitLine && (
            <path d={profitLine} fill="none" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
          )}

          {data.map((d, idx) => {
            const sPt = salesPts[idx];
            const pPt = profitPts[idx];
            const isHovered = hoveredIdx === idx;
            return (
              <g
                key={d.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                {isHovered && (
                  <line
                    x1={sPt.x}
                    y1={padTop}
                    x2={sPt.x}
                    y2={padTop + chartH}
                    stroke="#94A3B8"
                    strokeDasharray="3 3"
                  />
                )}
                <circle
                  cx={sPt.x}
                  cy={sPt.y}
                  r={isHovered ? 5.5 : 3.5}
                  fill="#ffffff"
                  stroke="#2563EB"
                  strokeWidth="2.5"
                />
                <circle
                  cx={pPt.x}
                  cy={pPt.y}
                  r={isHovered ? 5.5 : 3.5}
                  fill="#ffffff"
                  stroke="#16A34A"
                  strokeWidth="2.5"
                />
                <text
                  x={sPt.x}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px] font-semibold"
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>

        {hoveredIdx !== null && data[hoveredIdx] && (
          <div className="mt-1 px-3 py-1.5 rounded-lg bg-[#0B1739] text-white text-xs flex items-center justify-between gap-4">
            <span className="font-bold text-amber-300">{data[hoveredIdx].label}</span>
            <div className="flex items-center gap-4 tabular-nums">
              <span>Sales: {formatINR(data[hoveredIdx].sales)}</span>
              <span className="text-emerald-300">Profit: {formatINR(data[hoveredIdx].profit)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export interface CategorySlice {
  name: string;
  amount: number;
  percent: number;
  color: string;
}

export const CategoryDonutChart: React.FC<{
  slices: CategorySlice[];
  totalRevenue: number;
}> = ({ slices, totalRevenue }) => {
  const size = 160;
  const strokeWidth = 26;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativePercent = 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-slate-900 text-sm sm:text-base">Sales by Category</h3>
        <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
          {formatINR(totalRevenue)}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 my-auto">
        <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
          <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke="#E2E8F0"
              strokeWidth={strokeWidth}
            />
            {totalRevenue > 0 &&
              slices
                .filter((s) => s.amount > 0)
                .map((slice) => {
                  const dash = (slice.percent / 100) * circumference;
                  const gap = circumference - dash;
                  const offset = -(cumulativePercent / 100) * circumference;
                  cumulativePercent += slice.percent;
                  return (
                    <circle
                      key={slice.name}
                      cx={size / 2}
                      cy={size / 2}
                      r={radius}
                      fill="transparent"
                      stroke={slice.color}
                      strokeWidth={strokeWidth}
                      strokeDasharray={`${dash} ${gap}`}
                      strokeDashoffset={offset}
                    />
                  );
                })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <Printer className="w-5 h-5 text-[#0B1739] mb-0.5" />
            <span className="text-[10px] font-bold text-slate-500 uppercase">Print Mix</span>
          </div>
        </div>

        <div className="flex-1 w-full space-y-2 max-h-44 overflow-y-auto pr-1">
          {slices.slice(0, 8).map((slice) => (
            <div key={slice.name} className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: slice.color }}
                />
                <div className="min-w-0">
                  <div className="font-semibold text-slate-800 truncate">{slice.name}</div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {formatINR(slice.amount)}
                  </div>
                </div>
              </div>
              <span className="font-bold text-slate-800 tabular-nums shrink-0">
                {slice.percent}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const MonthlyProfitBarChart: React.FC<{
  data: { label: string; profit: number }[];
}> = ({ data }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.profit), 100);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-slate-900 text-sm sm:text-base">Monthly Profit Trend</h3>
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
          This Year
        </span>
      </div>

      <div className="flex items-end justify-between gap-2 h-44 pt-4 pb-1 px-1 border-b border-slate-100">
        {data.map((item, idx) => {
          const pct = Math.max(4, Math.round((item.profit / Math.max(max, 1)) * 100));
          const hasValue = item.profit > 0;
          return (
            <div
              key={item.label}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer relative"
            >
              {hoverIdx === idx && (
                <div className="absolute -top-6 px-1.5 py-0.5 rounded bg-[#0B1739] text-white text-[10px] font-bold whitespace-nowrap tabular-nums z-10">
                  {formatINR(item.profit)}
                </div>
              )}
              <div className="w-full max-w-[28px] flex-1 flex items-end justify-center">
                <div
                  style={{ height: `${hasValue ? pct : 6}%` }}
                  className={`w-full rounded-t-md transition-all ${
                    hasValue
                      ? 'bg-gradient-to-t from-emerald-600 to-emerald-400 group-hover:from-emerald-700 group-hover:to-emerald-500'
                      : 'bg-slate-200'
                  }`}
                />
              </div>
              <span className="text-[10px] font-semibold text-slate-500 mt-1.5">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
