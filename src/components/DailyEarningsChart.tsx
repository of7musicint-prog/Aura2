import React, { useMemo } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { TrendingUp } from "lucide-react";

interface DailyEarningsChartProps {
  currentHashrate: number;
  t?: (key: string) => string;
}

export function DailyEarningsChart({ currentHashrate = 12.5, t }: DailyEarningsChartProps) {
  const dailyRate = currentHashrate * 0.15;

  const translate = (key: string, fallback: string) => {
    return t ? t(key) : fallback;
  };

  const data = useMemo(() => {
    const days = [];
    const now = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      
      // Seeded fluctuation to maintain consistent values across renders for the same date,
      // with a tiny bit of random noise
      const dateString = date.toDateString();
      let hash = 0;
      for (let j = 0; j < dateString.length; j++) {
        hash = dateString.charCodeAt(j) + ((hash << 5) - hash);
      }
      const seededNoise = (hash % 100) / 1000; // -0.05 to +0.05 approx
      const fluctuation = seededNoise + (Math.sin(date.getDate()) * 0.03); // +/- 8%
      
      const earnings = Math.max(0.1, dailyRate * (1 + fluctuation));
      const hashrate = Math.max(1, currentHashrate * (1 + fluctuation * 0.5));
      
      const locale = t ? (t("locale") || "es-ES") : "es-ES";
      const label = date.toLocaleDateString(locale === "en" ? "en-US" : locale === "fr" ? "fr-FR" : "es-ES", { weekday: "short", day: "numeric" });

      days.push({
        date: label,
        earnings: Number(earnings.toFixed(2)),
        hashrate: Number(hashrate.toFixed(1)),
      });
    }
    return days;
  }, [currentHashrate, dailyRate, t]);

  // Calculate sum of last 7 days earnings
  const total7Days = useMemo(() => {
    return data.reduce((sum, item) => sum + item.earnings, 0);
  }, [data]);

  return (
    <div className="bg-[#050505] border border-[#1c1c1c] rounded-3xl p-6 relative overflow-hidden shadow-xl" id="daily_earnings_chart_container">
      {/* Background glow gradient */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/5 rounded-full filter blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-green-500/10 rounded-xl text-green-400 border border-green-500/20 shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-white text-xs font-mono font-bold uppercase tracking-wider">{translate("chart_title_earnings", "TENDENCIA DE GANANCIAS DIARIAS (7D)")}</h4>
            <span className="text-[10px] text-gray-500 font-mono">{translate("chart_desc_earnings", "Últimos 7 días de rendimiento neto acumulado")}</span>
          </div>
        </div>

        {/* Dynamic Total */}
        <div className="bg-black/60 border border-[#1a1a1a] rounded-xl px-3.5 py-1.5 flex items-center space-x-2 self-start sm:self-center">
          <span className="text-[10px] font-mono text-gray-500 uppercase font-bold">{translate("chart_total_7d", "TOTAL 7D")}:</span>
          <span className="text-green-400 text-xs font-mono font-bold">
            ${total7Days.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
          </span>
        </div>
      </div>

      {/* Chart container */}
      <div className="w-full h-[220px] mt-2 select-none">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 10, right: 15, left: -15, bottom: 5 }}
          >
            <defs>
              <linearGradient id="earningsLineGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="#222" 
              opacity={0.3}
              vertical={false}
            />
            
            <XAxis 
              dataKey="date" 
              stroke="#555"
              fontSize={9}
              fontFamily="JetBrains Mono, monospace"
              tickLine={false}
              axisLine={{ stroke: '#222' }}
            />
            
            <YAxis 
              stroke="#555"
              fontSize={9}
              fontFamily="JetBrains Mono, monospace"
              tickLine={false}
              axisLine={false}
              tickFormatter={(val) => `$${val}`}
            />
            
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const p = payload[0].payload;
                  return (
                    <div className="bg-[#0B0B0C]/95 border border-green-500/40 p-3 rounded-xl shadow-2xl text-left font-mono">
                      <div className="text-[8px] font-bold text-gray-500 uppercase mb-1">
                        {translate("chart_mining_day", "DÍA DE MINADO")}
                      </div>
                      <div className="text-[10px] text-white font-bold mb-1">
                        {p.date}
                      </div>
                      <div className="flex items-center space-x-1 mt-0.5">
                        <span className="text-gray-400 text-[9px]">{translate("chart_earnings_label", "Ganancia")}:</span>
                        <span className="text-green-400 text-xs font-extrabold">${p.earnings.toFixed(2)} USD</span>
                      </div>
                      <div className="flex items-center space-x-1 mt-0.5">
                        <span className="text-gray-400 text-[9px]">{translate("chart_avg_hashrate", "Hashrate Prom")}:</span>
                        <span className="text-white text-[10px] font-bold">{p.hashrate} TH/s</span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            
            <Line
              type="monotone"
              dataKey="earnings"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ r: 4, stroke: '#10b981', strokeWidth: 1.5, fill: '#050505' }}
              activeDot={{ r: 6, stroke: '#ffffff', strokeWidth: 1.5, fill: '#10b981' }}
              className="drop-shadow-[0_2px_8px_rgba(16,185,129,0.4)]"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Extra helper details footer inside the card */}
      <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#121214] mt-4 text-xs font-mono">
        <div>
          <span className="text-gray-500 text-[8px] uppercase block">{translate("chart_avg_daily", "Promedio Diario")}</span>
          <span className="text-white text-[11px] font-mono font-bold mt-0.5 block">
            ${(total7Days / 7).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
          </span>
        </div>
        <div className="text-right">
          <span className="text-gray-500 text-[8px] uppercase block">{translate("chart_pool_status", "Estado del Pool")}</span>
          <span className="text-green-400 text-[10px] font-mono font-bold mt-0.5 uppercase flex items-center justify-end space-x-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span>{translate("chart_optimizing", "Optimizando Pagos")}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
