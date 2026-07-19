import React, { useState, useMemo } from "react";
import { Activity, Cpu, Calendar, TrendingUp } from "lucide-react";

interface MiningPerformanceChartProps {
  currentHashrate: number;
  t?: (key: string) => string;
}

type TimeFrame = "6H" | "12H" | "24H" | "7D";

export function MiningPerformanceChart({ currentHashrate = 12.5, t }: MiningPerformanceChartProps) {
  const [timeframe, setTimeframe] = useState<TimeFrame>("24H");
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const translate = (key: string, fallback: string) => {
    return t ? t(key) : fallback;
  };

  // Generate dynamic, realistic mining performance points centered around the user's hashrate
  const chartData = useMemo(() => {
    const pointsCount = timeframe === "6H" ? 6 : timeframe === "12H" ? 12 : timeframe === "24H" ? 24 : 14;
    
    const now = new Date();
    const data = [];
    
    for (let i = pointsCount - 1; i >= 0; i--) {
      const time = new Date(now.getTime() - i * (timeframe === "7D" ? 12 : 1) * 3600 * 1000);
      
      // Calculate a pseudo-random fluctuation around the current hashrate
      const seed = Math.sin((time.getTime() / 1000000)) * Math.cos((time.getTime() / 5000000));
      const fluctuationPercent = (seed * 0.08) + ((Math.random() - 0.5) * 0.04); // +/- 12% max fluctuation
      const val = Math.max(0.5, currentHashrate * (1 + fluctuationPercent));
      
      // Calculate theoretical shares accepted at this block/hour
      const shares = Math.floor(val * (timeframe === "7D" ? 180 : 15) * (0.95 + Math.random() * 0.1));
      
      let label = "";
      const locale = t ? (t("locale") || "es-ES") : "es-ES";
      const dateLocale = locale === "en" ? "en-US" : locale === "fr" ? "fr-FR" : "es-ES";
      if (timeframe === "7D") {
        label = time.toLocaleDateString(dateLocale, { weekday: "short", day: "numeric" });
      } else {
        label = time.toLocaleTimeString(dateLocale, { hour: "2-digit", minute: "2-digit" });
      }

      data.push({
        value: Number(val.toFixed(2)),
        shares,
        label,
        timestamp: time.toISOString(),
      });
    }
    return data;
  }, [timeframe, currentHashrate, t]);

  // Compute SVG dimensions and path coordinates
  const width = 600;
  const height = 180;
  const padding = { top: 20, right: 20, bottom: 30, left: 40 };

  const boundsWidth = width - padding.left - padding.right;
  const boundsHeight = height - padding.top - padding.bottom;

  const { minVal, maxVal } = useMemo(() => {
    const values = chartData.map((d) => d.value);
    const min = Math.min(...values) * 0.95;
    const max = Math.max(...values) * 1.05;
    return { minVal: min, maxVal: max };
  }, [chartData]);

  // Generate point coordinates on the SVG canvas
  const points = useMemo(() => {
    return chartData.map((d, i) => {
      const x = padding.left + (i / (chartData.length - 1)) * boundsWidth;
      const y =
        padding.top +
        boundsHeight -
        ((d.value - minVal) / (maxVal - minVal || 1)) * boundsHeight;
      return { x, y, ...d };
    });
  }, [chartData, minVal, maxVal, boundsWidth, boundsHeight]);

  // Generate bezier curve path
  const linePath = useMemo(() => {
    if (points.length === 0) return "";
    let path = `M ${points[0].x} ${points[0].y}`;
    
    for (let i = 0; i < points.length - 1; i++) {
      const curr = points[i];
      const next = points[i + 1];
      // Control points for a beautiful smooth bezier transition
      const cpX1 = curr.x + (next.x - curr.x) / 3;
      const cpY1 = curr.y;
      const cpX2 = curr.x + (2 * (next.x - curr.x)) / 3;
      const cpY2 = next.y;
      
      path += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${next.x} ${next.y}`;
    }
    return path;
  }, [points]);

  // Generate the area fill path underneath the curve
  const areaPath = useMemo(() => {
    if (points.length === 0) return "";
    return `${linePath} L ${points[points.length - 1].x} ${height - padding.bottom} L ${points[0].x} ${height - padding.bottom} Z`;
  }, [points, linePath]);

  return (
    <div className="bg-[#050505] border border-[#1c1c1c] rounded-3xl p-6 relative overflow-hidden" id="mining_performance_card">
      {/* Glow highlight */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-[#D90429]/5 rounded-full filter blur-3xl pointer-events-none" />

      {/* Card Header with Timeframe selector */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-[#D90429]/10 rounded-xl text-[#D90429] border border-[#D90429]/20 shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-white text-xs font-mono font-bold uppercase tracking-wider">{translate("chart_title_perf", "RENDIMIENTO DEL HASHRATE")}</h4>
            <span className="text-[10px] text-gray-500 font-mono">{translate("chart_desc_perf", "Fluctuación de potencia activa en tiempo real")}</span>
          </div>
        </div>

        {/* Timeframe Chips */}
        <div className="flex bg-black/60 border border-[#1a1a1a] rounded-xl p-1 self-start sm:self-center">
          {(["6H", "12H", "24H", "7D"] as TimeFrame[]).map((tf) => (
            <button
              key={tf}
              onClick={() => {
                setTimeframe(tf);
                setHoveredIndex(null);
              }}
              className={`px-3 py-1 text-[9px] font-mono font-bold rounded-lg transition-all cursor-pointer ${
                timeframe === tf
                  ? "bg-[#D90429] text-white shadow-md shadow-[#D90429]/10"
                  : "text-gray-500 hover:text-white"
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* The Responsive SVG Container */}
      <div className="relative w-full h-[190px] mt-2 select-none">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full overflow-visible"
        >
          <defs>
            {/* Glowing gradient for the line area */}
            <linearGradient id="chartAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D90429" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#D90429" stopOpacity="0.00" />
            </linearGradient>

            {/* Glowing gradient for the stroke */}
            <linearGradient id="chartLineGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ef233c" />
              <stop offset="50%" stopColor="#D90429" />
              <stop offset="100%" stopColor="#ff3355" />
            </linearGradient>
            
            {/* Soft grid pattern stroke */}
            <pattern id="grid" width="40" height="20" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 20" fill="none" stroke="#ffffff" strokeOpacity="0.015" strokeWidth="1" />
            </pattern>
          </defs>

          {/* Grid background inside bounds */}
          <rect
            x={padding.left}
            y={padding.top}
            width={boundsWidth}
            height={boundsHeight}
            fill="url(#grid)"
          />

          {/* Horizontal Grid lines */}
          {Array.from({ length: 4 }).map((_, i) => {
            const y = padding.top + (i / 3) * boundsHeight;
            const val = maxVal - (i / 3) * (maxVal - minVal);
            return (
              <g key={i} className="opacity-40">
                <line
                  x1={padding.left}
                  y1={y}
                  x2={width - padding.right}
                  y2={y}
                  stroke="#222"
                  strokeWidth="1"
                  strokeDasharray="2 4"
                />
                <text
                  x={padding.left - 8}
                  y={y + 4}
                  fill="#555"
                  fontSize="8"
                  fontFamily="JetBrains Mono, monospace"
                  textAnchor="end"
                >
                  {val.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Vertical bounds lines */}
          <line
            x1={padding.left}
            y1={height - padding.bottom}
            x2={width - padding.right}
            y2={height - padding.bottom}
            stroke="#222"
            strokeWidth="1.5"
          />

          {/* Render Area fill under curve */}
          {points.length > 0 && (
            <path d={areaPath} fill="url(#chartAreaGradient)" />
          )}

          {/* Render Curve Line */}
          {points.length > 0 && (
            <path
              d={linePath}
              fill="none"
              stroke="url(#chartLineGradient)"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="drop-shadow-[0_2px_8px_rgba(217,4,41,0.35)]"
            />
          )}

          {/* Invisible interactive vertical bar anchors for hover trigger */}
          {points.map((pt, idx) => {
            const colWidth = boundsWidth / (points.length - 1);
            return (
              <rect
                key={idx}
                x={pt.x - colWidth / 2}
                y={padding.top}
                width={colWidth}
                height={boundsHeight}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
            );
          })}

          {/* Render circles at data nodes */}
          {points.map((pt, idx) => {
            const isHovered = hoveredIndex === idx;
            return (
              <g key={idx}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 5.5 : 2.5}
                  fill={isHovered ? "#ff3355" : "#D90429"}
                  stroke={isHovered ? "#ffffff" : "transparent"}
                  strokeWidth={isHovered ? 1.5 : 0}
                  className="transition-all duration-150 ease-out"
                />
                
                {/* Horizontal Tick Labels */}
                {idx % (timeframe === "24H" ? 4 : timeframe === "12H" ? 2 : 1) === 0 && (
                  <text
                    x={pt.x}
                    y={height - padding.bottom + 15}
                    fill="#555"
                    fontSize="8"
                    fontFamily="JetBrains Mono, monospace"
                    textAnchor="middle"
                  >
                    {pt.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Floating HTML tooltip */}
        {hoveredIndex !== null && points[hoveredIndex] && (
          <div
            className="absolute z-20 bg-[#0B0B0C]/95 border border-[#D90429]/40 p-3 rounded-xl shadow-xl pointer-events-none text-left"
            style={{
              left: `${Math.min(
                (points[hoveredIndex].x / width) * 100,
                82
              )}%`,
              top: `${Math.min(
                (points[hoveredIndex].y / height) * 100 - 30,
                65
              )}%`,
              transform: "translate(-50%, -100%)",
            }}
          >
            <div className="text-[8px] font-mono font-bold text-gray-500 uppercase">
              {timeframe === "7D" ? translate("chart_daily_log", "REGISTRO DIARIO") : translate("chart_hourly_log", "REGISTRO HORARIO")}
            </div>
            <div className="flex items-baseline space-x-1.5 mt-0.5">
              <span className="text-[#D90429] text-xs font-mono font-extrabold">
                {points[hoveredIndex].value.toFixed(2)}
              </span>
              <span className="text-white text-[8px] font-mono font-bold uppercase">
                TH/S
              </span>
            </div>
            <div className="text-[9px] text-gray-400 font-mono mt-1 flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
              <span>{points[hoveredIndex].shares} Shares</span>
            </div>
            <div className="text-[8px] text-gray-600 font-mono mt-0.5">
              {points[hoveredIndex].label}
            </div>
          </div>
        )}
      </div>

      {/* Extra live stats row below chart */}
      <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#121214] mt-3">
        <div className="bg-black/40 p-2.5 rounded-xl border border-[#121214] text-center">
          <span className="text-gray-500 text-[8px] block font-mono uppercase">{translate("chart_min", "Mínima")}</span>
          <strong className="text-white text-[11px] font-mono block mt-0.5">
            {minVal ? (minVal / 0.95).toFixed(2) : "0.00"} <span className="text-gray-500 text-[8px]">TH/s</span>
          </strong>
        </div>
        <div className="bg-black/40 p-2.5 rounded-xl border border-[#121214] text-center">
          <span className="text-gray-500 text-[8px] block font-mono uppercase">{translate("chart_max", "Máxima")}</span>
          <strong className="text-white text-[11px] font-mono block mt-0.5">
            {maxVal ? (maxVal / 1.05).toFixed(2) : "0.00"} <span className="text-gray-500 text-[8px]">TH/s</span>
          </strong>
        </div>
        <div className="bg-black/40 p-2.5 rounded-xl border border-[#121214] text-center">
          <span className="text-gray-500 text-[8px] block font-mono uppercase">{translate("chart_stability", "Estabilidad")}</span>
          <strong className="text-green-500 text-[11px] font-mono block mt-0.5">
            98.84%
          </strong>
        </div>
      </div>
    </div>
  );
}
