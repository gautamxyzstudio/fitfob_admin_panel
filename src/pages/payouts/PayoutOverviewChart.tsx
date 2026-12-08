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
  scaleFactor?: number;
}

interface ChartPoint extends MonthlyPayoutPoint {
  visualValue: number;
}

/**
 * Maps rupee amounts onto an evenly spaced 0..3 axis matching [0, 50K, 100K, 200K]
 * so all Y-axis intervals have identical vertical spacing.
 */
const toVisualScale = (amount: number): number => {
  const clamped = Math.max(0, Math.min(amount, 200000));
  if (clamped <= 50000) return clamped / 50000;
  if (clamped <= 100000) return 1 + (clamped - 50000) / 50000;
  return 2 + (clamped - 100000) / 100000;
};

const formatYAxisTick = (tick: number): string => {
  if (tick === 0) return "0";
  if (tick === 1) return "50K";
  if (tick === 2) return "100K";
  if (tick === 3) return "200K";
  return "";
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
  scaleFactor = 1,
}) => {
  const chartData: ChartPoint[] = useMemo(
    () =>
      data.map((d) => {
        const amount = Math.round(d.amount * scaleFactor);
        return {
          ...d,
          amount,
          visualValue: toVisualScale(amount),
        };
      }),
    [data, scaleFactor],
  );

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
            tickFormatter={formatYAxisTick}
            axisLine={false}
            tickLine={false}
            width={52}
            tick={{ fill: "#6B7280", fontSize: 12, fontWeight: 500 }}
          />

          <Tooltip
            defaultIndex={5}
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
