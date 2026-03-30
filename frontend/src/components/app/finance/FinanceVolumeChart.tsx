import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useTheme } from '../../../contexts/ThemeContext';

export type FinanceChartPoint = {
  date: string;
  totalUsd: number;
};

export type FinanceVolumeChartProps = {
  data: FinanceChartPoint[];
  period: 'month' | 'year' | 'custom_month';
};

export default function FinanceVolumeChart({
  data,
  period,
}: FinanceVolumeChartProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const axisTickColor = isDark ? '#EDF2F7' : '#64748B';
  const gridStroke = isDark ? 'rgba(226,232,240,0.16)' : 'rgba(100,116,139,0.25)';
  const barFill = isDark ? '#34D399' : '#0d9488';
  const tooltipBg = isDark
    ? 'rgba(26,32,44,0.95)'
    : 'rgba(255,255,255,0.95)';
  const tooltipBorder = isDark ? '#3F444E' : '#E2E8F0';
  const tooltipBoxShadow = isDark
    ? 'none'
    : '0 1px 2px rgba(0,0,0,0.06)';

  const title =
    period === 'year'
      ? 'Volume by month (USD)'
      : 'Volume by day (USD)';

  const tooltipContent = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: Array<{ value?: number }>;
    label?: string;
  }) => {
    if (!active || !payload || payload.length === 0) return null;

    const raw = payload[0]?.value;
    const value =
      typeof raw === 'number' ? raw : Number(raw ?? 0);
    const formatted = Number.isFinite(value)
      ? value.toLocaleString('en-US', {
          style: 'currency',
          currency: 'USD',
        })
      : '—';

    return (
      <div
        style={{
          backgroundColor: tooltipBg,
          border: `1px solid ${tooltipBorder}`,
          boxShadow: tooltipBoxShadow,
        }}
        className={
          isDark
            ? 'rounded-lg px-3 py-2 text-xs text-slate-100'
            : 'rounded-lg px-3 py-2 text-xs text-slate-700'
        }
      >
        <div>{label}</div>
        <div
          className={
            isDark
              ? 'mt-1 text-slate-100'
              : 'mt-1 text-slate-900 font-medium'
          }
        >
          {formatted}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-full min-h-0 flex-col rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:!bg-slate-900">
      <h3 className="mb-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
        {title}
      </h3>
      <div className="min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: axisTickColor }} />
            <YAxis tick={{ fontSize: 11, fill: axisTickColor }} />
            <Tooltip
              content={tooltipContent}
              cursor={{ fill: 'transparent' }}
              wrapperStyle={{ outline: 'none' }}
              labelStyle={{ color: axisTickColor }}
              itemStyle={{ color: axisTickColor }}
            />
            <Bar dataKey="totalUsd" fill={barFill} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
