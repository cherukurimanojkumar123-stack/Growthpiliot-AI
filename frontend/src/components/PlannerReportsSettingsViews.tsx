import React, { useState } from 'react';
import {
  CalendarDays,
  Plus,
  Download,
  Check,
  Palette,
  BookOpen,
  Crown,
  X,
} from 'lucide-react';
import { SocialPost } from '../data/growthPilotData';
import { APP_THEMES, ThemeId } from '../theme/themes';

interface SocialPlannerViewProps {
  posts: SocialPost[];
  onAddPost: (post: Omit<SocialPost, 'id'>) => void;
  onToggleStatus: (id: string) => void;
}

export const SocialPlannerView: React.FC<SocialPlannerViewProps> = ({
  posts,
  onAddPost,
  onToggleStatus,
}) => {
  const [platformFilter, setPlatformFilter] = useState<'All' | SocialPost['platform']>('All');
  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState<SocialPost['platform']>('LinkedIn');
  const [day, setDay] = useState<SocialPost['scheduledDay']>('Wed');
  const [time, setTime] = useState<SocialPost['scheduledTime']>('9am');
  const [caption, setCaption] = useState('');

  const filtered = posts.filter(
    (p) => platformFilter === 'All' || p.platform === platformFilter
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddPost({
      platform,
      title: title.trim(),
      caption: caption.trim() || 'Scheduled via GrowthPilot Social Media Content Planner.',
      scheduledDay: day,
      scheduledTime: time,
      status: 'Scheduled',
      predictedReach: '9.8k impressions',
      campaign: 'Organic Growth',
    });
    setTitle('');
    setCaption('');
    setShowNew(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div
        className="rounded-[20px] p-4 border flex flex-wrap items-center justify-between gap-3"
        style={{
          backgroundColor: 'var(--gp-surface)',
          borderColor: 'var(--gp-border)',
        }}
      >
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['All', 'LinkedIn', 'X', 'Instagram', 'YouTube'] as const).map((pl) => (
            <button
              key={pl}
              onClick={() => setPlatformFilter(pl)}
              className="px-3 py-1.5 rounded-xl text-[12.5px] font-medium cursor-pointer"
              style={{
                backgroundColor: platformFilter === pl ? 'var(--gp-accent)' : 'var(--gp-surface-alt)',
                color: platformFilter === pl ? '#FFFFFF' : 'var(--gp-text-secondary)',
              }}
            >
              {pl}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowNew(!showNew)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12.5px] font-semibold text-white cursor-pointer"
          style={{ backgroundColor: 'var(--gp-accent)' }}
        >
          <Plus size={14} />
          <span>Schedule Post</span>
        </button>
      </div>

      {showNew && (
        <form
          onSubmit={handleAdd}
          className="rounded-[20px] p-5 border grid grid-cols-1 md:grid-cols-4 gap-3"
          style={{
            backgroundColor: 'var(--gp-surface)',
            borderColor: 'var(--gp-border-strong)',
          }}
        >
          <input
            type="text"
            required
            placeholder="Post headline..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="md:col-span-2 px-3 py-2 rounded-xl border text-[13px] outline-none"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-primary)',
            }}
          />
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as SocialPost['platform'])}
            className="px-3 py-2 rounded-xl border text-[13px] outline-none"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-primary)',
            }}
          >
            <option value="LinkedIn">LinkedIn</option>
            <option value="X">X</option>
            <option value="Instagram">Instagram</option>
            <option value="YouTube">YouTube</option>
          </select>
          <div className="flex gap-2">
            <select
              value={day}
              onChange={(e) => setDay(e.target.value as SocialPost['scheduledDay'])}
              className="flex-1 px-2.5 py-2 rounded-xl border text-[13px] outline-none"
              style={{
                backgroundColor: 'var(--gp-surface-alt)',
                borderColor: 'var(--gp-border)',
                color: 'var(--gp-text-primary)',
              }}
            >
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <select
              value={time}
              onChange={(e) => setTime(e.target.value as SocialPost['scheduledTime'])}
              className="flex-1 px-2.5 py-2 rounded-xl border text-[13px] outline-none"
              style={{
                backgroundColor: 'var(--gp-surface-alt)',
                borderColor: 'var(--gp-border)',
                color: 'var(--gp-text-primary)',
              }}
            >
              {['9am', '11am', '2pm', '4pm', '5pm'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <input
            type="text"
            placeholder="Caption summary..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="md:col-span-3 px-3 py-2 rounded-xl border text-[13px] outline-none"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-primary)',
            }}
          />
          <button
            type="submit"
            className="py-2 px-4 rounded-xl text-[13px] font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--gp-accent)' }}
          >
            Add to Queue
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((post) => (
          <div
            key={post.id}
            className="rounded-[20px] p-5 border flex flex-col justify-between gap-3"
            style={{
              backgroundColor: 'var(--gp-surface)',
              borderColor: 'var(--gp-border)',
            }}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11.5px] font-semibold" style={{ color: 'var(--gp-accent-bright)' }}>
                  {post.platform} · {post.scheduledDay} at {post.scheduledTime}
                </span>
                <button
                  onClick={() => onToggleStatus(post.id)}
                  className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold cursor-pointer"
                  style={{
                    backgroundColor:
                      post.status === 'Published'
                        ? 'var(--gp-positive-bg)'
                        : 'var(--gp-surface-alt)',
                    color:
                      post.status === 'Published'
                        ? 'var(--gp-positive-text)'
                        : 'var(--gp-text-secondary)',
                  }}
                >
                  {post.status}
                </button>
              </div>
              <h3 className="font-display text-[15px] font-bold" style={{ color: 'var(--gp-text-primary)' }}>
                {post.title}
              </h3>
              <p className="text-[12.5px] mt-1.5 leading-relaxed" style={{ color: 'var(--gp-text-secondary)' }}>
                {post.caption}
              </p>
            </div>

            <div className="pt-3 border-t flex items-center justify-between text-[11.5px]" style={{ borderColor: 'var(--gp-border)' }}>
              <span className="flex items-center gap-1.5" style={{ color: 'var(--gp-text-muted)' }}>
                <CalendarDays size={13} />
                <span>{post.campaign}</span>
              </span>
              <span className="font-semibold tabular-nums" style={{ color: 'var(--gp-text-primary)' }}>
                Est. {post.predictedReach}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface ReportsViewProps {
  onExportReport: () => void;
  onMarkReportsRead: () => void;
  unreadReportsCount: number;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  onExportReport,
  onMarkReportsRead,
  unreadReportsCount,
}) => {
  const reports = [
    {
      title: 'September AI Lead Scoring & Funnel Attribution',
      date: 'Generated 12 Sep 2026',
      summary: '+54.5% pipeline revenue lift after deploying automated pricing follow-ups.',
      isNew: unreadReportsCount > 0,
    },
    {
      title: 'Q3 Multi-Channel CAC Efficiency Audit',
      date: 'Generated 10 Sep 2026',
      summary: '$23,123 saved across Labor, Content AI, Follow-ups, and Ad Spend optimization.',
      isNew: unreadReportsCount > 1,
    },
    {
      title: 'Social Media Engagement & Optimal Timing Matrix',
      date: 'Generated 02 Sep 2026',
      summary: 'Wednesday 9am & Thursday 2pm slots produced 3.4x higher reply velocity.',
      isNew: false,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div
        className="rounded-[20px] p-5 border flex flex-wrap items-center justify-between gap-3"
        style={{
          backgroundColor: 'var(--gp-surface)',
          borderColor: 'var(--gp-border)',
        }}
      >
        <div>
          <h2 className="font-display text-[16px] font-bold" style={{ color: 'var(--gp-text-primary)' }}>
            Executive Growth Reports
          </h2>
          <p className="text-[12.5px]" style={{ color: 'var(--gp-text-muted)' }}>
            Downloadable CSV & attribution summaries across all active GrowthPilot workspaces
          </p>
        </div>
        <div className="flex items-center gap-2">
          {unreadReportsCount > 0 && (
            <button
              onClick={onMarkReportsRead}
              className="px-3.5 py-2 rounded-xl border text-[12.5px] font-medium cursor-pointer"
              style={{
                borderColor: 'var(--gp-border)',
                color: 'var(--gp-text-secondary)',
              }}
            >
              Mark {unreadReportsCount} as Read
            </button>
          )}
          <button
            onClick={onExportReport}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12.5px] font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--gp-accent)' }}
          >
            <Download size={14} />
            <span>Download Full CSV</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {reports.map((r) => (
          <div
            key={r.title}
            className="rounded-[20px] p-5 border flex flex-col justify-between gap-4"
            style={{
              backgroundColor: 'var(--gp-surface)',
              borderColor: r.isNew ? 'var(--gp-accent-bright)' : 'var(--gp-border)',
            }}
          >
            <div>
              <div className="text-[11px] font-semibold" style={{ color: 'var(--gp-accent-bright)' }}>
                {r.isNew ? 'NEW REPORT · ' : ''}{r.date}
              </div>
              <h3 className="font-display text-[15px] font-bold mt-1" style={{ color: 'var(--gp-text-primary)' }}>
                {r.title}
              </h3>
              <p className="text-[12.5px] mt-2 leading-relaxed" style={{ color: 'var(--gp-text-secondary)' }}>
                {r.summary}
              </p>
            </div>
            <button
              onClick={onExportReport}
              className="w-full py-2 rounded-xl border text-[12.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--gp-surface-alt)',
                borderColor: 'var(--gp-border)',
                color: 'var(--gp-text-primary)',
              }}
            >
              <Download size={13} />
              <span>Export CSV</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

interface SettingsViewProps {
  themeId: ThemeId;
  onThemeChange: (id: ThemeId) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  themeId,
  onThemeChange,
}) => (
  <div className="flex flex-col gap-4">
    <div
      className="rounded-[20px] p-5 border"
      style={{
        backgroundColor: 'var(--gp-surface)',
        borderColor: 'var(--gp-border)',
      }}
    >
      <div className="flex items-center gap-2.5 mb-1">
        <Palette size={18} style={{ color: 'var(--gp-accent-bright)' }} />
        <h2 className="font-display text-[17px] font-bold" style={{ color: 'var(--gp-text-primary)' }}>
          Runtime Theme Studio
        </h2>
      </div>
      <p className="text-[13px] mb-4" style={{ color: 'var(--gp-text-secondary)' }}>
        Switch GrowthPilot’s color system live at runtime. Default theme uses Mist Slate & Botanical Moss (#121619 / #1D2623 / #3F6B58).
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.values(APP_THEMES).map((theme) => {
          const active = theme.id === themeId;
          return (
            <button
              key={theme.id}
              onClick={() => onThemeChange(theme.id)}
              className="p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-4"
              style={{
                backgroundColor: active ? 'var(--gp-accent-soft)' : 'var(--gp-surface-alt)',
                borderColor: active ? 'var(--gp-accent-bright)' : 'var(--gp-border)',
              }}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-[15px] font-bold" style={{ color: 'var(--gp-text-primary)' }}>
                    {theme.name}
                  </span>
                  {active && <Check size={15} style={{ color: 'var(--gp-accent-bright)' }} />}
                </div>
                <div className="text-[12px] mt-0.5" style={{ color: 'var(--gp-text-muted)' }}>
                  {theme.subtitle} · {theme.mode.toUpperCase()} MODE
                </div>
                <div className="flex items-center gap-2 mt-3">
                  {theme.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="text-[10.5px] font-mono-num px-2 py-0.5 rounded border"
                      style={{
                        backgroundColor: 'var(--gp-surface)',
                        borderColor: 'var(--gp-border)',
                        color: 'var(--gp-text-secondary)',
                      }}
                    >
                      {hex}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5 shrink-0">
                {theme.swatches.map((hex) => (
                  <span
                    key={hex}
                    className="w-6 h-6 rounded-lg border"
                    style={{
                      backgroundColor: hex,
                      borderColor: 'rgba(255,255,255,0.18)',
                    }}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  </div>
);

export const HelpView: React.FC = () => (
  <div
    className="rounded-[20px] p-6 border flex flex-col gap-4"
    style={{
      backgroundColor: 'var(--gp-surface)',
      borderColor: 'var(--gp-border)',
    }}
  >
    <div className="flex items-center gap-2.5">
      <BookOpen size={18} style={{ color: 'var(--gp-accent-bright)' }} />
      <h2 className="font-display text-[17px] font-bold" style={{ color: 'var(--gp-text-primary)' }}>
        GrowthPilot Automation Playbooks
      </h2>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[13px]">
      <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--gp-surface-alt)', borderColor: 'var(--gp-border)' }}>
        <div className="font-semibold mb-1" style={{ color: 'var(--gp-text-primary)' }}>
          01. Intelligent Lead Scoring
        </div>
        <p style={{ color: 'var(--gp-text-secondary)' }}>
          Configure behavioral engagement, firmographic fit, and recency weights to surface ready-to-close accounts automatically.
        </p>
      </div>
      <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--gp-surface-alt)', borderColor: 'var(--gp-border)' }}>
        <div className="font-semibold mb-1" style={{ color: 'var(--gp-text-primary)' }}>
          02. Automated Follow-ups
        </div>
        <p style={{ color: 'var(--gp-text-secondary)' }}>
          Trigger personalized multi-step email and LinkedIn sequences whenever a prospect crosses your MQL threshold.
        </p>
      </div>
      <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--gp-surface-alt)', borderColor: 'var(--gp-border)' }}>
        <div className="font-semibold mb-1" style={{ color: 'var(--gp-text-primary)' }}>
          03. Content & Campaign Studio
        </div>
        <p style={{ color: 'var(--gp-text-secondary)' }}>
          Draft copy in the AI Content Assistant and push directly to your peak-hour slots in the Social Content Planner.
        </p>
      </div>
    </div>
  </div>
);

export const UpgradeModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div
        className="w-full max-w-md rounded-3xl p-6 border shadow-2xl"
        style={{
          backgroundColor: 'var(--gp-surface)',
          borderColor: 'var(--gp-border-strong)',
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Crown size={18} style={{ color: 'var(--gp-accent-bright)' }} />
            <h3 className="font-display text-[17px] font-bold" style={{ color: 'var(--gp-text-primary)' }}>
              GrowthPilot Pro
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ color: 'var(--gp-text-muted)' }}
          >
            <X size={16} />
          </button>
        </div>

        <p className="text-[13px] mb-4" style={{ color: 'var(--gp-text-secondary)' }}>
          Unlock unlimited workspaces, custom AI lead scoring models, and multi-channel campaign automation for scaling teams.
        </p>

        <div
          className="p-4 rounded-2xl border mb-4"
          style={{
            backgroundColor: 'var(--gp-surface-alt)',
            borderColor: 'var(--gp-border)',
          }}
        >
          <div className="font-display text-[24px] font-bold tabular-nums" style={{ color: 'var(--gp-text-primary)' }}>
            $79 <span className="text-[13px] font-normal" style={{ color: 'var(--gp-text-muted)' }}>/ month</span>
          </div>
          <ul className="mt-3 flex flex-col gap-1.5 text-[12.5px]" style={{ color: 'var(--gp-text-secondary)' }}>
            <li>· Up to 25,000 AI-scored leads / month</li>
            <li>· Unlimited automated follow-up cadences</li>
            <li>· Full AI campaign & social planner sync</li>
          </ul>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-[13px] font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--gp-accent)' }}
          >
            Start 14-Day Trial
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border text-[13px] font-medium cursor-pointer"
            style={{
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-secondary)',
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
