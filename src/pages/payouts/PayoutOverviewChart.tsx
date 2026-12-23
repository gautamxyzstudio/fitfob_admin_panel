import React, { useMemo } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import type { MonthlyPayoutPoint } from "./payouts.types";

interface PayoutOverviewChartProps {
  data: MonthlyPayoutPoint[];
  defaultActiveIndex?: number;
}

interface ChartPoint extends MonthlyPayoutPoint {
  visualValue: number;
}

const getAxisConfig = (maxAmount: number) => {
  if (maxAmount <= 10000) {
    return {
      thresholds: [0, 2000, 5000, 10000] as const,
      labels: ["0", "2K", "5K", "10K"] as const,
    };
  }
  if (maxAmount <= 50000) {
    return {
      thresholds: [0, 10000, 25000, 50000] as const,
      labels: ["0", "10K", "25K", "50K"] as const,
    };
  }
  if (maxAmount <= 200000) {
    return {
      thresholds: [0, 50000, 100000, 200000] as const,
      labels: ["0", "50K", "100K", "200K"] as const,
    };
  }
  const top = Math.ceil(maxAmount / 100000) * 100000;
  const mid = Math.round(top * 0.5);
  const low = Math.round(top * 0.25);
  return {
    thresholds: [0, low, mid, top] as const,
    labels: [
      "0",
      `${Math.round(low / 1000)}K`,
      `${Math.round(mid / 1000)}K`,
      `${Math.round(top / 1000)}K`,
    ] as const,
  };
};

const toVisualScale = (
  amount: number,
  thresholds: readonly [number, number, number, number],
): number => {
  const [t0, t1, t2, t3] = thresholds;
  const clamped = Math.max(0, Math.min(amount, t3));
  if (clamped <= t1) return t1 === t0 ? 0 : (clamped - t0) / (t1 - t0);
  if (clamped <= t2) return 1 + (clamped - t1) / (t2 - t1);
  return 2 + (clamped - t2) / (t3 - t2);
};

const CustomPayoutTooltip: React.FC<TooltipContentProps<number, string>> = ({
  active,
  payload,
}) => {
  if (!active || !payload || payload.length === 0) return null;

  const point = payload[0]?.payload as ChartPoint | undefined;
  if (!point) return null;

  return (
    <div className="relative bg-white rounded-xl shadow-[0_4px_18px_rgba(0,0,0,0.09)] border border-gray-100 px-3.5 py-2 text-center min-w-[92px] pointer-events-none">
      <div className="text-[11px] font-medium text-[#787571] leading-tight whitespace-nowrap">
        {point.fullLabel}
      </div>
      <div className="text-xs sm:text-sm font-bold text-[#1C1C1C] mt-0.5 whitespace-nowrap">
        ₹{point.amount.toLocaleString("en-IN")}
      </div>
    </div>
  );
};

const PayoutOverviewChart: React.FC<PayoutOverviewChartProps> = ({
  data,
  defaultActiveIndex,
}) => {
  const axisConfig = useMemo(() => {
    const maxVal = data.reduce((max, item) => Math.max(max, item.amount), 0);
    return getAxisConfig(maxVal);
  }, [data]);

  const chartData: ChartPoint[] = useMemo(
    () =>
      data.map((d) => ({
        ...d,
        visualValue: toVisualScale(d.amount, axisConfig.thresholds),
      })),
    [data, axisConfig],
  );

  const resolvedDefaultIndex = useMemo(() => {
    if (typeof defaultActiveIndex === "number") return defaultActiveIndex;
    for (let i = chartData.length - 1; i >= 0; i--) {
      if (chartData[i].amount > 0) return i;
    }
    return 5;
  }, [chartData, defaultActiveIndex]);

  return (
    <div className="w-full h-[225px] sm:h-[245px] select-none">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{ top: 20, right: 12, left: -12, bottom: 0 }}
        >
          <defs>
            <linearGradient id="payoutAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E23744" stopOpacity={0.28} />
              <stop offset="75%" stopColor="#E23744" stopOpacity={0.06} />
              <stop offset="100%" stopColor="#E23744" stopOpacity={0} />
            </linearGradient>
          </defs>

          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            padding={{ left: 10, right: 10 }}
            tick={{ fill: "#6B7280", fontSize: 12, fontWeight: 500 }}
            dy={8}
          />

          <YAxis
            domain={[0, 3]}
            ticks={[0, 1, 2, 3]}
            tickFormatter={(tick: number) => axisConfig.labels[tick] ?? ""}
            axisLine={false}
            tickLine={false}
            width={52}
            tick={{ fill: "#6B7280", fontSize: 12, fontWeight: 500 }}
          />

          <Tooltip
            defaultIndex={resolvedDefaultIndex}
            cursor={{ stroke: "#FFFFFF", strokeWidth: 2 }}
            content={(props) => (
              <CustomPayoutTooltip
                {...(props as TooltipContentProps<number, string>)}
              />
            )}
          />

          <Area
            type="monotone"
            dataKey="visualValue"
            stroke="#E23744"
            strokeWidth={2}
            fill="url(#payoutAreaGradient)"
            activeDot={{
              r: 5,
              fill: "#E23744",
              stroke: "#FFFFFF",
              strokeWidth: 2,
            }}
            isAnimationActive={true}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PayoutOverviewChart;
