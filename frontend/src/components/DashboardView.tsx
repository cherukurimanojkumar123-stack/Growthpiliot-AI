import React, { useMemo, useState } from 'react';
import {
  Database,
  Users,
  ShoppingBag,
  MoreVertical,
  BarChart3,
  SlidersHorizontal,
  ChevronDown,
  TrendingDown,
  Download,
  MapPin,
  Plus,
  Clock,
  Sparkles,
  Briefcase,
  Megaphone,
  Send,
  Target,
  ArrowUpRight,
  CalendarDays,
  PenSquare,
  Rocket,
} from 'lucide-react';
import {
  COST_EFFICIENCY_METRICS,
  DATE_RANGES,
  DateRangePreset,
  GEOGRAPHY_METRICS,
  HEATMAP_DAYS,
  HEATMAP_TIMES,
  HeatmapSlot,
  INITIAL_HEATMAP,
  MONTHLY_OVERVIEW_DATA,
  NavView,
} from '../data/growthPilotData';

interface DashboardViewProps {
  datePreset: DateRangePreset;
  onNavigate: (view: NavView) => void;
  onExportReport: () => void;
  leadsCount: number;
  avgAiScore: number;
  activeSequencesCount: number;
  scheduledPostsCount: number;
  compactNumbers?: boolean;
  defaultRegion?: string;
}

function formatKpiNumber(val: number, compact: boolean): string {
  if (!compact) return val.toLocaleString('en-US');
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) {
    const k = val / 1_000;
    return Number.isInteger(k) ? `${k}K` : `${k.toFixed(1)}K`;
  }
  return String(val);
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  datePreset,
  onNavigate,
  onExportReport,
  leadsCount,
  avgAiScore,
  activeSequencesCount,
  scheduledPostsCount,
  compactNumbers = false,
  defaultRegion = 'USA',
}) => {
  const multiplier = DATE_RANGES[datePreset].multiplier;

  // Monthly Bar Chart state (defaults to 'Sep' active tooltip like Picture 1)
  const [activeMonth, setActiveMonth] = useState<string>('Sep');
  const [channelFilter, setChannelFilter] = useState<'All' | 'LinkedIn' | 'Email' | 'Social'>('All');
  const [periodMode, setPeriodMode] = useState<'Year' | 'Quarter' | 'Month'>('Year');

  // Cost rings hover state
  const [hoveredRingId, setHoveredRingId] = useState<string | null>(null);

  // Geography selected state defaults to user's General -> Primary Target Region
  const [selectedGeo, setSelectedGeo] = useState<string | null>(defaultRegion);

  // Heatmap state
  const [heatmapPeriod, setHeatmapPeriod] = useState<'Week' | 'Last Week' | 'Month'>('Week');
  const [selectedSlot, setSelectedSlot] = useState<HeatmapSlot | null>(
    INITIAL_HEATMAP.find((s) => s.day === 'Wed' && s.time === '9am') || null
  );

  // Channel filter scaling for realistic interactive chart updates
  const channelScale = useMemo(() => {
    switch (channelFilter) {
      case 'LinkedIn':
        return 0.72;
      case 'Email':
        return 0.85;
      case 'Social':
        return 0.64;
      default:
        return 1;
    }
  }, [channelFilter]);

  const chartData = useMemo(() => {
    const periodFactor = periodMode === 'Year' ? 1 : periodMode === 'Quarter' ? 0.88 : 0.76;
    return MONTHLY_OVERVIEW_DATA.map((d) => ({
      ...d,
      organicVal: Math.round(d.organic * channelScale * periodFactor),
      aiVal: Math.round(d.aiAssisted * channelScale * periodFactor),
    }));
  }, [channelScale, periodMode]);

  const activePoint =
    chartData.find((d) => d.month === activeMonth) || chartData[7];

  const kpiRevenue = formatKpiNumber(Math.round(380000 * multiplier), compactNumbers);
  const kpiLeads = formatKpiNumber(
    Math.round((5254 + (leadsCount - 6) * 45) * multiplier),
    compactNumbers
  );
  const kpiOrders = formatKpiNumber(Math.round(98230 * multiplier), compactNumbers);
  const costSaved = formatKpiNumber(
    Math.round(23123 * (multiplier > 1 ? 1.45 : multiplier < 1 ? 0.42 : 1)),
    compactNumbers
  );

  const heatmapFactor = heatmapPeriod === 'Week' ? 1 : heatmapPeriod === 'Last Week' ? 0.86 : 3.2;

  const cycleChannelFilter = () => {
    const order: ('All' | 'LinkedIn' | 'Email' | 'Social')[] = ['All', 'LinkedIn', 'Email', 'Social'];
    const next = order[(order.indexOf(channelFilter) + 1) % order.length];
    setChannelFilter(next);
  };

  const cyclePeriodMode = () => {
    const order: ('Year' | 'Quarter' | 'Month')[] = ['Year', 'Quarter', 'Month'];
    setPeriodMode(order[(order.indexOf(periodMode) + 1) % order.length]);
  };

  const cycleHeatmapPeriod = () => {
    const order: ('Week' | 'Last Week' | 'Month')[] = ['Week', 'Last Week', 'Month'];
    setHeatmapPeriod(order[(order.indexOf(heatmapPeriod) + 1) % order.length]);
  };

  const getHeatCellBg = (level: 0 | 1 | 2 | 3 | 4) => {
    return `var(--gp-heat-${level})`;
  };

  const getRingIcon = (key: 'labor' | 'marketing' | 'logistics' | 'ads') => {
    switch (key) {
      case 'labor':
        return <Briefcase size={13} />;
      case 'marketing':
        return <Megaphone size={13} />;
      case 'logistics':
        return <Send size={13} />;
      case 'ads':
        return <Target size={13} />;
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* ROW 1: 3 KPI Cards (Exact Picture 1 Geometry) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Pipeline Revenue */}
        <div
          className="rounded-[20px] p-5 border transition-colors duration-200 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--gp-surface)',
            borderColor: 'var(--gp-border)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--gp-surface-alt)',
                  borderColor: 'var(--gp-border)',
                  color: 'var(--gp-accent-bright)',
                }}
              >
                <Database size={16} />
              </div>
              <div className="min-w-0">
                <div
                  className="text-[14px] font-medium truncate"
                  style={{ color: 'var(--gp-text-primary)' }}
                >
                  Pipeline revenue
                </div>
                <div className="text-[11px] truncate" style={{ color: 'var(--gp-text-muted)' }}>
                  AI Campaign Attribution
                </div>
              </div>
            </div>
            <button
              onClick={() => onNavigate('reports')}
              title="View revenue attribution"
              className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
              style={{ color: 'var(--gp-text-muted)' }}
            >
              <MoreVertical size={15} />
            </button>
          </div>

          <div className="flex items-end justify-between gap-2">
            <span
              className="font-display text-[28px] font-bold tracking-tight tabular-nums leading-none"
              style={{ color: 'var(--gp-text-primary)' }}
            >
              $ {kpiRevenue}
            </span>
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-semibold tabular-nums whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--gp-positive-bg)',
                color: 'var(--gp-positive-text)',
              }}
            >
              + 54,5% <ArrowUpRight size={12} />
            </span>
          </div>
        </div>

        {/* Card 2: AI-Scored Leads */}
        <div
          className="rounded-[20px] p-5 border transition-colors duration-200 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--gp-surface)',
            borderColor: 'var(--gp-border)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--gp-surface-alt)',
                  borderColor: 'var(--gp-border)',
                  color: 'var(--gp-accent-bright)',
                }}
              >
                <Users size={16} />
              </div>
              <div className="min-w-0">
                <div
                  className="text-[14px] font-medium truncate"
                  style={{ color: 'var(--gp-text-primary)' }}
                >
                  AI-scored leads
                </div>
                <div className="text-[11px] truncate tabular-nums" style={{ color: 'var(--gp-text-muted)' }}>
                  Avg intent score {avgAiScore}/100
                </div>
              </div>
            </div>
            <button
              onClick={() => onNavigate('scoring')}
              title="Open AI Lead Scoring"
              className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
              style={{ color: 'var(--gp-text-muted)' }}
            >
              <MoreVertical size={15} />
            </button>
          </div>

          <div className="flex items-end justify-between gap-2">
            <span
              className="font-display text-[28px] font-bold tracking-tight tabular-nums leading-none"
              style={{ color: 'var(--gp-text-primary)' }}
            >
              + {kpiLeads}
            </span>
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-semibold tabular-nums whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--gp-positive-bg)',
                color: 'var(--gp-positive-text)',
              }}
            >
              + 23,5% <ArrowUpRight size={12} />
            </span>
          </div>
        </div>

        {/* Card 3: Automated Follow-ups & Conversions */}
        <div
          className="rounded-[20px] p-5 border transition-colors duration-200 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--gp-surface)',
            borderColor: 'var(--gp-border)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--gp-surface-alt)',
                  borderColor: 'var(--gp-border)',
                  color: 'var(--gp-accent-bright)',
                }}
              >
                <ShoppingBag size={16} />
              </div>
              <div className="min-w-0">
                <div
                  className="text-[14px] font-medium truncate"
                  style={{ color: 'var(--gp-text-primary)' }}
                >
                  Campaign touches
                </div>
                <div className="text-[11px] truncate tabular-nums" style={{ color: 'var(--gp-text-muted)' }}>
                  {activeSequencesCount} auto sequences · {scheduledPostsCount} queued
                </div>
              </div>
            </div>
            <button
              onClick={() => onNavigate('followups')}
              title="Open Automated Follow-up Assistant"
              className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
              style={{ color: 'var(--gp-text-muted)' }}
            >
              <MoreVertical size={15} />
            </button>
          </div>

          <div className="flex items-end justify-between gap-2">
            <span
              className="font-display text-[28px] font-bold tracking-tight tabular-nums leading-none"
              style={{ color: 'var(--gp-text-primary)' }}
            >
              + {kpiOrders}
            </span>
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-semibold tabular-nums whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--gp-positive-bg)',
                color: 'var(--gp-positive-text)',
              }}
            >
              + 42,9% <ArrowUpRight size={12} />
            </span>
          </div>
        </div>
      </div>

      {/* ROW 2: Sales/Growth Overview Bar Chart (8 cols) + Reducing CAC Concentric Rings (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left: Growth & Campaign Overview */}
        <section
          aria-label="Growth and campaign overview chart"
          className="xl:col-span-8 rounded-[20px] p-5 border flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--gp-surface)',
            borderColor: 'var(--gp-border)',
          }}
        >
          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-3">
              <div
                className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--gp-surface-alt)',
                  borderColor: 'var(--gp-border)',
                  color: 'var(--gp-accent-bright)',
                }}
              >
                <BarChart3 size={16} />
              </div>
              <h2
                className="font-display text-[16px] font-semibold"
                style={{ color: 'var(--gp-text-primary)' }}
              >
                Growth Overview
              </h2>
              <span className="text-[12px] flex items-center gap-1.5" style={{ color: 'var(--gp-text-muted)' }}>
                <span>After adding</span>
                <strong style={{ color: 'var(--gp-text-primary)' }}>AI Pilots</strong>
                <span className="font-semibold tabular-nums" style={{ color: 'var(--gp-accent-bright)' }}>
                  + 32,8% ↗
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={cycleChannelFilter}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[12px] font-medium cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--gp-surface-alt)',
                  borderColor: 'var(--gp-border)',
                  color: 'var(--gp-text-primary)',
                }}
              >
                <span>{channelFilter === 'All' ? 'Filter' : channelFilter}</span>
                <SlidersHorizontal size={12} />
              </button>
              <button
                onClick={cyclePeriodMode}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[12px] font-medium cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--gp-surface-alt)',
                  borderColor: 'var(--gp-border)',
                  color: 'var(--gp-text-primary)',
                }}
              >
                <span>{periodMode}</span>
                <ChevronDown size={13} />
              </button>
            </div>
          </div>

          {/* Legend Row matching Picture 1 */}
          <div className="flex items-center justify-end gap-5 mb-3 text-[12px]">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-sm inline-block"
                style={{ backgroundColor: 'var(--gp-chart-bar-a)' }}
              />
              <span style={{ color: 'var(--gp-text-secondary)' }}>Baseline 2025</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-sm inline-block"
                style={{ backgroundColor: 'var(--gp-chart-bar-b)' }}
              />
              <span style={{ color: 'var(--gp-text-secondary)' }}>AI Growth 2026</span>
            </div>
          </div>

          {/* Interactive Grouped Bar Chart */}
          <div className="relative pt-8 pb-1">
            {/* Floating Comparison Tooltip Card (Exact Picture 1 style) */}
            <div
              className="hidden sm:block absolute top-0 left-1/2 -translate-x-1/4 z-10 rounded-xl px-3.5 py-2.5 shadow-xl border pointer-events-none transition-all duration-200"
              style={{
                backgroundColor: 'var(--gp-tooltip-bg)',
                color: 'var(--gp-tooltip-text)',
                borderColor: 'var(--gp-border)',
              }}
            >
              <div className="text-[11px] font-medium opacity-70 mb-1">
                Comparison <strong className="opacity-100">{activePoint.month}ember</strong>
              </div>
              <div className="flex items-center gap-2 text-[12px] font-semibold tabular-nums">
                <span
                  className="w-2 h-2 rounded-full inline-block"
                  style={{ backgroundColor: 'var(--gp-accent)' }}
                />
                <span>{activePoint.aiRevenueLabel}</span>
                <span className="text-[11px] text-emerald-600">↑</span>
              </div>
              <div className="flex items-center gap-2 text-[12px] font-semibold tabular-nums mt-0.5">
                <span
                  className="w-2 h-2 rounded-full inline-block"
                  style={{ backgroundColor: 'var(--gp-chart-bar-a)' }}
                />
                <span>{activePoint.baselineLabel}</span>
                <span className="text-[11px] text-rose-500">↓</span>
              </div>
            </div>

            <div className="flex gap-3">
              {/* Y-Axis */}
              <div
                className="flex flex-col justify-between text-[11px] tabular-nums pr-1 py-1 select-none"
                style={{ color: 'var(--gp-text-muted)', height: '190px' }}
              >
                <span>25k</span>
                <span>20k</span>
                <span>16k</span>
                <span>12k</span>
                <span>8k</span>
              </div>

              {/* Bars Area */}
              <div className="relative flex-1 flex flex-col justify-between" style={{ height: '190px' }}>
                {/* Dashed Horizontal Gridlines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none py-2">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <div
                      key={idx}
                      className="w-full border-b border-dashed"
                      style={{ borderColor: 'var(--gp-border)' }}
                    />
                  ))}
                </div>

                {/* Month Columns */}
                <div className="relative z-[1] flex items-end justify-between gap-1.5 sm:gap-2.5 h-full pt-2 pb-1 px-1">
                  {chartData.map((item) => {
                    const isSelected = item.month === activeMonth;
                    const organicH = Math.max(18, Math.min(100, ((item.organicVal - 6000) / 21000) * 100));
                    const aiH = Math.max(22, Math.min(100, ((item.aiVal - 6000) / 21000) * 100));
                    return (
                      <button
                        key={item.month}
                        type="button"
                        onMouseEnter={() => setActiveMonth(item.month)}
                        onClick={() => setActiveMonth(item.month)}
                        className="flex-1 h-full flex flex-col items-center justify-end gap-1 group cursor-pointer focus:outline-none"
                      >
                        <div className="w-full flex items-end justify-center gap-1 h-full">
                          <div
                            className="w-[42%] max-w-[12px] rounded-t-[4px] transition-all duration-200"
                            style={{
                              height: `${organicH}%`,
                              backgroundColor: 'var(--gp-chart-bar-a)',
                              opacity: isSelected ? 1 : 0.72,
                            }}
                          />
                          <div
                            className="w-[42%] max-w-[12px] rounded-t-[4px] transition-all duration-200"
                            style={{
                              height: `${aiH}%`,
                              backgroundColor: isSelected
                                ? 'var(--gp-accent-bright)'
                                : 'var(--gp-chart-bar-b)',
                              boxShadow: isSelected ? '0 0 12px var(--gp-accent-soft)' : 'none',
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* X-Axis Month Labels */}
            <div className="flex items-center justify-between pl-8 pr-1 mt-2">
              {chartData.map((item) => {
                const isSelected = item.month === activeMonth;
                return (
                  <button
                    key={item.month}
                    onClick={() => setActiveMonth(item.month)}
                    className="flex-1 text-center text-[11.5px] transition-colors cursor-pointer"
                    style={{
                      color: isSelected ? 'var(--gp-text-primary)' : 'var(--gp-text-muted)',
                      fontWeight: isSelected ? 700 : 400,
                    }}
                  >
                    {item.month}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Reducing Costs / Marketing Efficiency Concentric Rings */}
        <section
          aria-label="Reducing acquisition costs"
          className="xl:col-span-4 rounded-[20px] p-5 border flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--gp-surface)',
            borderColor: 'var(--gp-border)',
          }}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--gp-surface-alt)',
                  borderColor: 'var(--gp-border)',
                  color: 'var(--gp-accent-bright)',
                }}
              >
                <TrendingDown size={16} />
              </div>
              <h2
                className="font-display text-[16px] font-semibold"
                style={{ color: 'var(--gp-text-primary)' }}
              >
                Reducing costs
              </h2>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={onExportReport}
                title="Download cost report"
                className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
                style={{ color: 'var(--gp-text-muted)' }}
              >
                <Download size={15} />
              </button>
              <button
                onClick={() => onNavigate('campaigns')}
                title="Optimize campaign spend"
                className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
                style={{ color: 'var(--gp-text-muted)' }}
              >
                <MoreVertical size={15} />
              </button>
            </div>
          </div>

          {/* Concentric Multi-Ring Progress Chart + Floating Green Badge */}
          <div className="relative flex items-center justify-center my-2 py-2">
            {/* Floating Saved Callout (Picture 1 exact position) */}
            <div
              className="absolute top-2 left-2 sm:left-3 z-10 rounded-xl px-3 py-2 shadow-lg"
              style={{
                backgroundColor: 'var(--gp-positive-bg)',
                color: 'var(--gp-positive-text)',
              }}
            >
              <div className="font-display text-[15px] font-bold tabular-nums leading-tight">
                $ {costSaved}
              </div>
              <div className="text-[10.5px] font-semibold opacity-85">
                Saved for Sept 26
              </div>
            </div>

            <svg width="176" height="176" viewBox="0 0 180 180" className="overflow-visible">
              {[
                { id: 'ce-4', r: 74, pct: 82, color: 'var(--gp-chart-ring-1)' },
                { id: 'ce-3', r: 60, pct: 73, color: 'var(--gp-chart-ring-2)' },
                { id: 'ce-2', r: 46, pct: 55, color: 'var(--gp-chart-ring-3)' },
                { id: 'ce-1', r: 32, pct: 23, color: 'var(--gp-chart-ring-4)' },
              ].map((ring) => {
                const c = 2 * Math.PI * ring.r;
                const dashOffset = c * (1 - ring.pct / 100);
                const isHovered = hoveredRingId === ring.id;
                return (
                  <g key={ring.id} transform="rotate(-90 90 90)">
                    <circle
                      cx="90"
                      cy="90"
                      r={ring.r}
                      fill="none"
                      stroke="var(--gp-surface-alt)"
                      strokeWidth="8.5"
                    />
                    <circle
                      cx="90"
                      cy="90"
                      r={ring.r}
                      fill="none"
                      stroke={ring.color}
                      strokeWidth={isHovered ? '10.5' : '8.5'}
                      strokeLinecap="round"
                      strokeDasharray={c}
                      strokeDashoffset={dashOffset}
                      className="transition-all duration-300"
                    />
                  </g>
                );
              })}
              {/* Center Dollar Emblem */}
              <circle
                cx="90"
                cy="90"
                r="19"
                fill="var(--gp-surface-alt)"
                stroke="var(--gp-border-strong)"
                strokeWidth="1"
              />
              <text
                x="90"
                y="95"
                textAnchor="middle"
                fill="var(--gp-text-primary)"
                fontSize="16"
                fontWeight="700"
              >
                $
              </text>
            </svg>
          </div>

          {/* 4-Column Breakdown Legend */}
          <div className="grid grid-cols-4 gap-2 pt-2 border-t" style={{ borderColor: 'var(--gp-border)' }}>
            {COST_EFFICIENCY_METRICS.map((item) => {
              const active = hoveredRingId === item.id;
              return (
                <button
                  key={item.id}
                  onMouseEnter={() => setHoveredRingId(item.id)}
                  onMouseLeave={() => setHoveredRingId(null)}
                  onClick={() => onNavigate('campaigns')}
                  className="flex flex-col items-center text-center p-1.5 rounded-xl transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--gp-accent-soft)' : 'transparent',
                  }}
                >
                  <span className="mb-1" style={{ color: 'var(--gp-text-secondary)' }}>
                    {getRingIcon(item.iconKey)}
                  </span>
                  <div className="flex items-center gap-1 text-[12px] font-bold tabular-nums" style={{ color: 'var(--gp-text-primary)' }}>
                    <span
                      className="w-1.5 h-1.5 rounded-full inline-block"
                      style={{ backgroundColor: item.colorVar }}
                    />
                    <span>{item.pct}%</span>
                  </div>
                  <span className="text-[10.5px] truncate w-full" style={{ color: 'var(--gp-text-muted)' }}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* ROW 3: Clients/Leads Geography (5 cols) + Cadence/Engagement Heatmap (7 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left: Leads Geography */}
        <section
          aria-label="Leads geography"
          className="xl:col-span-5 rounded-[20px] p-5 border flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--gp-surface)',
            borderColor: 'var(--gp-border)',
          }}
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--gp-surface-alt)',
                  borderColor: 'var(--gp-border)',
                  color: 'var(--gp-accent-bright)',
                }}
              >
                <MapPin size={16} />
              </div>
              <h2
                className="font-display text-[16px] font-semibold"
                style={{ color: 'var(--gp-text-primary)' }}
              >
                Leads geography
              </h2>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onNavigate('leads')}
                title="View regional leads"
                className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
                style={{ color: 'var(--gp-text-muted)' }}
              >
                <Plus size={15} />
              </button>
              <button
                onClick={() => onNavigate('leads')}
                title="Lead pipeline details"
                className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
                style={{ color: 'var(--gp-text-muted)' }}
              >
                <MoreVertical size={15} />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {GEOGRAPHY_METRICS.map((geo) => {
              const isSelected = selectedGeo === geo.region;
              return (
                <button
                  key={geo.region}
                  onClick={() => setSelectedGeo(isSelected ? null : geo.region)}
                  className="text-left group cursor-pointer focus:outline-none"
                >
                  <div className="flex items-center justify-between text-[13.5px] mb-1.5">
                    <span className="flex items-center gap-2.5 font-medium" style={{ color: 'var(--gp-text-primary)' }}>
                      <span className="text-[16px] leading-none">{geo.flag}</span>
                      <span>{geo.region}</span>
                    </span>
                    <span className="text-[12.5px] font-semibold tabular-nums" style={{ color: 'var(--gp-accent-bright)' }}>
                      {geo.growth}
                    </span>
                  </div>
                  <div
                    className="w-full h-2 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--gp-surface-alt)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${geo.progress}%`,
                        background:
                          'linear-gradient(90deg, var(--gp-chart-bar-a) 0%, var(--gp-accent-bright) 100%)',
                      }}
                    />
                  </div>
                  {isSelected && (
                    <div className="mt-1.5 flex items-center justify-between text-[11px]" style={{ color: 'var(--gp-text-muted)' }}>
                      <span className="tabular-nums">{geo.leadsCount.toLocaleString()} scored leads</span>
                      <span>Top channel: {geo.topChannel}</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Orders / Engagement Cadence Heatmap */}
        <section
          aria-label="Campaign and follow-up cadence by time"
          className="xl:col-span-7 rounded-[20px] p-5 border flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--gp-surface)',
            borderColor: 'var(--gp-border)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--gp-surface-alt)',
                  borderColor: 'var(--gp-border)',
                  color: 'var(--gp-accent-bright)',
                }}
              >
                <Clock size={16} />
              </div>
              <div>
                <h2
                  className="font-display text-[16px] font-semibold leading-tight"
                  style={{ color: 'var(--gp-text-primary)' }}
                >
                  Cadence by time
                </h2>
                <p className="text-[11px]" style={{ color: 'var(--gp-text-muted)' }}>
                  Social posts & automated follow-up engagement
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* 5-step Intensity Legend */}
              <div className="hidden sm:flex items-center gap-1">
                {([0, 1, 2, 3, 4] as const).map((lvl) => (
                  <span
                    key={lvl}
                    className="w-3 h-3 rounded-[4px]"
                    style={{ backgroundColor: getHeatCellBg(lvl) }}
                  />
                ))}
              </div>
              <button
                onClick={onExportReport}
                title="Export cadence heatmap"
                className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
                style={{ color: 'var(--gp-text-muted)' }}
              >
                <Download size={14} />
              </button>
              <button
                onClick={cycleHeatmapPeriod}
                className="flex items-center gap-1.5 px-3 py-1 rounded-xl border text-[12px] font-medium cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--gp-surface-alt)',
                  borderColor: 'var(--gp-border)',
                  color: 'var(--gp-text-primary)',
                }}
              >
                <span>{heatmapPeriod}</span>
                <ChevronDown size={12} />
              </button>
            </div>
          </div>

          {/* 5 x 7 Heatmap Grid */}
          <div className="flex flex-col gap-1.5">
            {HEATMAP_TIMES.map((time) => (
              <div key={time} className="grid grid-cols-[44px_1fr] items-center gap-2">
                <span
                  className="text-[11px] tabular-nums text-right pr-1"
                  style={{ color: 'var(--gp-text-muted)' }}
                >
                  {time}
                </span>
                <div className="grid grid-cols-7 gap-1.5">
                  {HEATMAP_DAYS.map((day) => {
                    const slot = INITIAL_HEATMAP.find(
                      (s) => s.day === day && s.time === time
                    )!;
                    const displayCount = Math.max(1, Math.round(slot.count * heatmapFactor));
                    const isSelected =
                      selectedSlot?.day === day && selectedSlot?.time === time;

                    return (
                      <button
                        key={`${day}-${time}`}
                        onClick={() => setSelectedSlot(slot)}
                        className="relative h-8 rounded-[8px] text-[11.5px] font-semibold tabular-nums flex items-center justify-center transition-transform duration-150 hover:scale-[1.03] cursor-pointer"
                        style={{
                          backgroundColor: getHeatCellBg(slot.level),
                          color:
                            slot.level >= 3
                              ? '#FFFFFF'
                              : 'var(--gp-text-secondary)',
                          outline: isSelected
                            ? '2px solid var(--gp-accent-glow)'
                            : 'none',
                        }}
                      >
                        {slot.highlight && (
                          <Sparkles
                            size={9}
                            className="absolute top-1 left-1 opacity-75"
                          />
                        )}
                        <span>{displayCount}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* X-Axis Day Labels */}
            <div className="grid grid-cols-[44px_1fr] items-center gap-2 mt-1">
              <span />
              <div className="grid grid-cols-7 gap-1.5 text-center">
                {HEATMAP_DAYS.map((day) => (
                  <span
                    key={day}
                    className="text-[11px]"
                    style={{ color: 'var(--gp-text-muted)' }}
                  >
                    {day}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Selected Heatmap Slot Micro-Inspector */}
          {selectedSlot && (
            <div
              className="mt-3 pt-2.5 border-t flex flex-wrap items-center justify-between gap-2 text-[12px]"
              style={{ borderColor: 'var(--gp-border)' }}
            >
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-semibold" style={{ color: 'var(--gp-text-primary)' }}>
                  {selectedSlot.day} · {selectedSlot.time}
                </span>
                <span className="tabular-nums" style={{ color: 'var(--gp-text-secondary)' }}>
                  {selectedSlot.postsScheduled} social posts · {selectedSlot.followUpsSent} auto follow-ups
                </span>
              </div>
              <button
                onClick={() => onNavigate('planner')}
                className="text-[11.5px] font-semibold cursor-pointer hover:underline"
                style={{ color: 'var(--gp-accent-bright)' }}
              >
                Open Social Planner →
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Minute Details Strip: Direct Launchers for All 7 GrowthPilot Modules (Picture 2) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
        <QuickModuleTile
          icon={<Users size={16} />}
          title="Intelligent Lead Management"
          detail={`${leadsCount} active accounts · Pipeline CRM`}
          onClick={() => onNavigate('leads')}
        />
        <QuickModuleTile
          icon={<Target size={16} />}
          title="AI Lead Scoring"
          detail={`Avg score ${avgAiScore}/100 · Real-time intent`}
          onClick={() => onNavigate('scoring')}
        />
        <QuickModuleTile
          icon={<PenSquare size={16} />}
          title="AI Content Assistant"
          detail="Generate blogs, LinkedIn & ad copy"
          onClick={() => onNavigate('content')}
        />
        <QuickModuleTile
          icon={<Rocket size={16} />}
          title="AI Campaign & Planner"
          detail={`${scheduledPostsCount} posts scheduled · Multi-channel`}
          onClick={() => onNavigate('campaigns')}
        />
      </div>
    </div>
  );
};

interface QuickModuleTileProps {
  icon: React.ReactNode;
  title: string;
  detail: string;
  onClick: () => void;
}

const QuickModuleTile: React.FC<QuickModuleTileProps> = ({
  icon,
  title,
  detail,
  onClick,
}) => (
  <button
    onClick={onClick}
    className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border text-left transition-all duration-150 hover:translate-y-[-1px] cursor-pointer"
    style={{
      backgroundColor: 'var(--gp-surface)',
      borderColor: 'var(--gp-border)',
    }}
  >
    <div className="flex items-center gap-3 min-w-0">
      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
        style={{
          backgroundColor: 'var(--gp-accent-soft)',
          color: 'var(--gp-accent-bright)',
        }}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <div
          className="text-[13px] font-semibold truncate"
          style={{ color: 'var(--gp-text-primary)' }}
        >
          {title}
        </div>
        <div className="text-[11px] truncate" style={{ color: 'var(--gp-text-muted)' }}>
          {detail}
        </div>
      </div>
    </div>
    <CalendarDays size={14} className="shrink-0 opacity-0" />
  </button>
);
