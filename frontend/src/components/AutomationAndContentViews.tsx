import React, { useState } from 'react';
import {
  Send,
  Sparkles,
  Copy,
  Check,
  Rocket,
  CalendarPlus,
  MessageSquare,
  Zap,
} from 'lucide-react';
import { FollowUpSequence, SocialPost } from '../data/growthPilotData';

interface FollowUpAssistantViewProps {
  sequences: FollowUpSequence[];
  onToggleSequence: (id: string) => void;
}

export const FollowUpAssistantView: React.FC<FollowUpAssistantViewProps> = ({
  sequences,
  onToggleSequence,
}) => {
  const [selectedId, setSelectedId] = useState(sequences[0]?.id || '');
  const activeSeq = sequences.find((s) => s.id === selectedId) || sequences[0];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      {/* Sequence List */}
      <div className="xl:col-span-5 flex flex-col gap-3">
        {sequences.map((seq) => {
          const isSelected = seq.id === activeSeq?.id;
          return (
            <div
              key={seq.id}
              onClick={() => setSelectedId(seq.id)}
              className="rounded-[20px] p-4 border transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--gp-surface)',
                borderColor: isSelected ? 'var(--gp-accent-bright)' : 'var(--gp-border)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold" style={{ color: 'var(--gp-accent-bright)' }}>
                    {seq.channel} · {seq.stepsCount} steps
                  </div>
                  <h3 className="font-display text-[15px] font-bold mt-0.5" style={{ color: 'var(--gp-text-primary)' }}>
                    {seq.name}
                  </h3>
                  <p className="text-[12px] mt-0.5" style={{ color: 'var(--gp-text-muted)' }}>
                    {seq.targetSegment}
                  </p>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSequence(seq.id);
                  }}
                  className="px-3 py-1 rounded-xl text-[11.5px] font-semibold cursor-pointer shrink-0"
                  style={{
                    backgroundColor: seq.active
                      ? 'var(--gp-positive-bg)'
                      : 'var(--gp-surface-alt)',
                    color: seq.active
                      ? 'var(--gp-positive-text)'
                      : 'var(--gp-text-muted)',
                  }}
                >
                  {seq.active ? 'Running' : 'Paused'}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t text-[12px]" style={{ borderColor: 'var(--gp-border)' }}>
                <div>
                  <div className="text-[10.5px]" style={{ color: 'var(--gp-text-muted)' }}>Enrolled</div>
                  <div className="font-bold tabular-nums" style={{ color: 'var(--gp-text-primary)' }}>
                    {seq.enrolledLeads}
                  </div>
                </div>
                <div>
                  <div className="text-[10.5px]" style={{ color: 'var(--gp-text-muted)' }}>Reply Rate</div>
                  <div className="font-bold tabular-nums" style={{ color: 'var(--gp-accent-bright)' }}>
                    {seq.replyRate}%
                  </div>
                </div>
                <div>
                  <div className="text-[10.5px]" style={{ color: 'var(--gp-text-muted)' }}>Converted</div>
                  <div className="font-bold tabular-nums" style={{ color: 'var(--gp-text-primary)' }}>
                    {seq.conversionRate}%
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sequence Steps Timeline */}
      <div
        className="xl:col-span-7 rounded-[20px] p-5 border"
        style={{
          backgroundColor: 'var(--gp-surface)',
          borderColor: 'var(--gp-border)',
        }}
      >
        {activeSeq && (
          <>
            <div className="flex items-center justify-between gap-2 pb-4 border-b" style={{ borderColor: 'var(--gp-border)' }}>
              <div className="flex items-center gap-2.5">
                <Send size={17} style={{ color: 'var(--gp-accent-bright)' }} />
                <div>
                  <h2 className="font-display text-[16px] font-bold" style={{ color: 'var(--gp-text-primary)' }}>
                    {activeSeq.name}
                  </h2>
                  <p className="text-[12px]" style={{ color: 'var(--gp-text-muted)' }}>
                    Automated personalization tokens: {'{{first_name}}, {{company}}, {{intent_asset}}'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 mt-4">
              {activeSeq.steps.map((step, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl border"
                  style={{
                    backgroundColor: 'var(--gp-surface-alt)',
                    borderColor: 'var(--gp-border)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11.5px] font-semibold" style={{ color: 'var(--gp-accent-bright)' }}>
                      Step {i + 1} · {step.day}
                    </span>
                    <span className="text-[11.5px] font-semibold tabular-nums" style={{ color: 'var(--gp-text-secondary)' }}>
                      Open Rate: {step.openRate}
                    </span>
                  </div>
                  <div className="text-[14px] font-semibold mb-1" style={{ color: 'var(--gp-text-primary)' }}>
                    {step.subject}
                  </div>
                  <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--gp-text-secondary)' }}>
                    {step.preview}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

interface AiContentAssistantViewProps {
  onScheduleToPlanner: (post: Omit<SocialPost, 'id'>) => void;
}

export const AiContentAssistantView: React.FC<AiContentAssistantViewProps> = ({
  onScheduleToPlanner,
}) => {
  const [format, setFormat] = useState<'LinkedIn Post' | 'Email Follow-up' | 'Blog Outline' | 'Paid Ad Copy'>('LinkedIn Post');
  const [tone, setTone] = useState<'Executive' | 'Conversational' | 'Data-Driven'>('Data-Driven');
  const [topic, setTopic] = useState('How AI Lead Scoring reduces B2B customer acquisition cost by 34%');
  const [copied, setCopied] = useState(false);
  const [scheduledToast, setScheduledToast] = useState(false);

  const [draft, setDraft] = useState(
    `Most B2B revenue teams don't have a lead volume problem—they have a prioritization bottleneck.\n\nWhen every demo request enters the same static queue, high-intent buyers wait while SDRs chase cold form fills.\n\nHere is what changes when you combine AI Lead Scoring with Automated Follow-ups:\n• Pricing-page returners are routed within 15 minutes\n• Personalized case studies match industry & role automatically\n• Ad spend shifts toward channels driving scored MQLs, cutting CAC by 34%.\n\nWant our Q4 scoring weight template? Comment "PILOT" and I'll send it over.`
  );

  const handleGenerate = () => {
    const cleanTopic = topic.trim() || 'AI-powered marketing automation';
    if (format === 'LinkedIn Post') {
      setDraft(
        `${tone === 'Data-Driven' ? '34% lower CAC in 90 days—without increasing ad spend.' : 'Why high-growth marketing teams are replacing manual sequences.'}\n\nFocus: ${cleanTopic}.\n\n1. Score every inbound signal automatically (engagement + firmographic fit).\n2. Trigger context-aware follow-ups within 15 minutes of intent.\n3. Schedule social proof during peak engagement windows (Wed 9am & Thu 2pm).\n\nGrowthPilot aligns your content, pipeline, and revenue telemetry in one place.`
      );
    } else if (format === 'Email Follow-up') {
      setDraft(
        `Subject: Quick benchmark on ${cleanTopic}\n\nHi {{first_name}},\n\nNoticed {{company}} has been scaling demand generation this quarter. Based on teams in your segment, tightening ${cleanTopic.toLowerCase()} typically lifts qualified pipeline conversion by 23–38%.\n\nI put together a 2-minute breakdown tailored to {{company}}—open to a quick look on Thursday?\n\nBest,\nJacob`
      );
    } else if (format === 'Blog Outline') {
      setDraft(
        `Title: ${cleanTopic}: The 2026 Playbook\n\nH2: Why Traditional Lead Routing Breaks at Scale\nH2: Building a Transparent AI Lead Scoring Matrix\nH2: Designing Automated Follow-ups That Feel Human\nH2: Measuring Pipeline Attribution & CAC Reduction\n\nTarget CTA: Download the GrowthPilot Benchmark Kit.`
      );
    } else {
      setDraft(
        `Headline: Cut CAC 34% with ${cleanTopic}\nPrimary Text: Stop guessing which leads will close. GrowthPilot scores buyer intent live, automates follow-ups, and plans high-converting social campaigns.\nCTA Button: Start Free Workspace`
      );
    }
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(draft);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handlePushToPlanner = () => {
    onScheduleToPlanner({
      platform: 'LinkedIn',
      title: topic.slice(0, 62) || 'AI Generated Growth Post',
      caption: draft.slice(0, 180),
      scheduledDay: 'Wed',
      scheduledTime: '9am',
      status: 'Scheduled',
      predictedReach: '12.4k impressions',
      campaign: 'AI Content Studio',
    });
    setScheduledToast(true);
    setTimeout(() => setScheduledToast(false), 2200);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <div
        className="xl:col-span-5 rounded-[20px] p-5 border flex flex-col gap-4"
        style={{
          backgroundColor: 'var(--gp-surface)',
          borderColor: 'var(--gp-border)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <Sparkles size={18} style={{ color: 'var(--gp-accent-bright)' }} />
          <h2 className="font-display text-[16px] font-bold" style={{ color: 'var(--gp-text-primary)' }}>
            Content Brief & Parameters
          </h2>
        </div>

        <div>
          <label className="block text-[12px] font-medium mb-1.5" style={{ color: 'var(--gp-text-secondary)' }}>
            Content Format
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(['LinkedIn Post', 'Email Follow-up', 'Blog Outline', 'Paid Ad Copy'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFormat(f)}
                className="px-3 py-2 rounded-xl border text-[12.5px] font-medium cursor-pointer text-left"
                style={{
                  backgroundColor: format === f ? 'var(--gp-accent-soft)' : 'var(--gp-surface-alt)',
                  borderColor: format === f ? 'var(--gp-accent-bright)' : 'var(--gp-border)',
                  color: 'var(--gp-text-primary)',
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-medium mb-1.5" style={{ color: 'var(--gp-text-secondary)' }}>
            Voice & Tone
          </label>
          <div className="flex gap-2">
            {(['Data-Driven', 'Executive', 'Conversational'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTone(t)}
                className="flex-1 px-2.5 py-1.5 rounded-xl border text-[12px] font-medium cursor-pointer"
                style={{
                  backgroundColor: tone === t ? 'var(--gp-accent)' : 'var(--gp-surface-alt)',
                  borderColor: 'var(--gp-border)',
                  color: tone === t ? '#FFFFFF' : 'var(--gp-text-secondary)',
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-medium mb-1.5" style={{ color: 'var(--gp-text-secondary)' }}>
            Campaign Topic or Angle
          </label>
          <textarea
            rows={3}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full p-3 rounded-xl border text-[13px] outline-none resize-none"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-primary)',
            }}
          />
        </div>

        <button
          onClick={handleGenerate}
          className="w-full py-2.5 px-4 rounded-xl text-[13px] font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
          style={{ backgroundColor: 'var(--gp-accent)' }}
        >
          <Zap size={15} />
          <span>Generate Marketing Draft</span>
        </button>
      </div>

      <div
        className="xl:col-span-7 rounded-[20px] p-5 border flex flex-col justify-between gap-4"
        style={{
          backgroundColor: 'var(--gp-surface)',
          borderColor: 'var(--gp-border)',
        }}
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <MessageSquare size={16} style={{ color: 'var(--gp-accent-bright)' }} />
              <span className="font-display text-[15px] font-bold" style={{ color: 'var(--gp-text-primary)' }}>
                Generated Copy Editor
              </span>
            </div>
            <span className="text-[11.5px] tabular-nums" style={{ color: 'var(--gp-text-muted)' }}>
              {draft.split(/\s+/).filter(Boolean).length} words
            </span>
          </div>

          <textarea
            rows={11}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full p-4 rounded-2xl border text-[13.5px] leading-relaxed outline-none"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-primary)',
            }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-[12px]" style={{ color: 'var(--gp-accent-bright)' }}>
            {scheduledToast ? 'Added to Social Media Content Planner (Wed 9am).' : ''}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-[12.5px] font-medium cursor-pointer"
              style={{
                backgroundColor: 'var(--gp-surface-alt)',
                borderColor: 'var(--gp-border)',
                color: 'var(--gp-text-primary)',
              }}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              onClick={handlePushToPlanner}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12.5px] font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--gp-accent)' }}
            >
              <CalendarPlus size={14} />
              <span>Send to Social Planner</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AiCampaignGeneratorView: React.FC<{
  experimentalForecasts?: boolean;
}> = ({ experimentalForecasts = true }) => {
  const [goal, setGoal] = useState<'Pipeline Expansion' | 'Product Launch' | 'ABM Enterprise'>('Pipeline Expansion');
  const [budget, setBudget] = useState(18000);
  const [durationWeeks, setDurationWeeks] = useState(6);
  const [generatedSeed, setGeneratedSeed] = useState(1);

  const projectedLeads = Math.round((budget / 38) * (goal === 'Pipeline Expansion' ? 1.15 : goal === 'Product Launch' ? 1.25 : 0.78) + generatedSeed * 4);
  const projectedPipeline = Math.round(projectedLeads * 310);

  const channelSplit = [
    { name: 'LinkedIn ABM & Lead Gen', pct: 42, amt: Math.round(budget * 0.42) },
    { name: 'AI Email Follow-up Sequences', pct: 26, amt: Math.round(budget * 0.26) },
    { name: 'Organic Content & SEO Hub', pct: 20, amt: Math.round(budget * 0.2) },
    { name: 'Retargeting Paid Social', pct: 12, amt: Math.round(budget * 0.12) },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <div
        className="xl:col-span-5 rounded-[20px] p-5 border flex flex-col gap-4"
        style={{
          backgroundColor: 'var(--gp-surface)',
          borderColor: 'var(--gp-border)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <Rocket size={18} style={{ color: 'var(--gp-accent-bright)' }} />
          <h2 className="font-display text-[16px] font-bold" style={{ color: 'var(--gp-text-primary)' }}>
            Campaign Blueprint Builder
          </h2>
        </div>

        <div>
          <label className="block text-[12px] font-medium mb-1.5" style={{ color: 'var(--gp-text-secondary)' }}>
            Primary Objective
          </label>
          <div className="flex flex-col gap-2">
            {(['Pipeline Expansion', 'Product Launch', 'ABM Enterprise'] as const).map((g) => (
              <button
                key={g}
                onClick={() => setGoal(g)}
                className="px-3.5 py-2.5 rounded-xl border text-left text-[13px] font-medium cursor-pointer"
                style={{
                  backgroundColor: goal === g ? 'var(--gp-accent-soft)' : 'var(--gp-surface-alt)',
                  borderColor: goal === g ? 'var(--gp-accent-bright)' : 'var(--gp-border)',
                  color: 'var(--gp-text-primary)',
                }}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between text-[12.5px] mb-1">
            <span style={{ color: 'var(--gp-text-secondary)' }}>Campaign Budget</span>
            <span className="font-bold tabular-nums" style={{ color: 'var(--gp-accent-bright)' }}>
              ${budget.toLocaleString()}
            </span>
          </div>
          <input
            type="range"
            min={5000}
            max={60000}
            step={1000}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-full accent-[#3F6B58] cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-[12.5px] mb-1">
            <span style={{ color: 'var(--gp-text-secondary)' }}>Duration</span>
            <span className="font-bold tabular-nums" style={{ color: 'var(--gp-text-primary)' }}>
              {durationWeeks} weeks
            </span>
          </div>
          <input
            type="range"
            min={2}
            max={12}
            value={durationWeeks}
            onChange={(e) => setDurationWeeks(Number(e.target.value))}
            className="w-full accent-[#3F6B58] cursor-pointer"
          />
        </div>

        <button
          onClick={() => setGeneratedSeed((s) => s + 1)}
          className="w-full py-2.5 px-4 rounded-xl text-[13px] font-semibold text-white cursor-pointer"
          style={{ backgroundColor: 'var(--gp-accent)' }}
        >
          Regenerate Campaign Forecast
        </button>
      </div>

      <div
        className="xl:col-span-7 rounded-[20px] p-5 border flex flex-col gap-5"
        style={{
          backgroundColor: 'var(--gp-surface)',
          borderColor: 'var(--gp-border)',
        }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--gp-surface-alt)', borderColor: 'var(--gp-border)' }}>
            <div className="text-[11.5px]" style={{ color: 'var(--gp-text-muted)' }}>Projected MQLs</div>
            <div className="font-display text-[24px] font-bold tabular-nums mt-1" style={{ color: 'var(--gp-text-primary)' }}>
              +{projectedLeads}
            </div>
          </div>
          <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--gp-surface-alt)', borderColor: 'var(--gp-border)' }}>
            <div className="text-[11.5px]" style={{ color: 'var(--gp-text-muted)' }}>Est. Pipeline</div>
            <div className="font-display text-[24px] font-bold tabular-nums mt-1" style={{ color: 'var(--gp-accent-bright)' }}>
              ${projectedPipeline.toLocaleString()}
            </div>
          </div>
          <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--gp-surface-alt)', borderColor: 'var(--gp-border)' }}>
            <div className="text-[11.5px]" style={{ color: 'var(--gp-text-muted)' }}>Projected ROAS</div>
            <div className="font-display text-[24px] font-bold tabular-nums mt-1" style={{ color: 'var(--gp-text-primary)' }}>
              {(projectedPipeline / budget).toFixed(1)}x
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-display text-[14.5px] font-semibold mb-3" style={{ color: 'var(--gp-text-primary)' }}>
            Recommended Channel Budget Allocation ({goal})
          </h3>
          <div className="flex flex-col gap-3">
            {channelSplit.map((ch) => (
              <div key={ch.name}>
                <div className="flex items-center justify-between text-[12.5px] mb-1">
                  <span style={{ color: 'var(--gp-text-primary)' }}>{ch.name}</span>
                  <span className="tabular-nums font-semibold" style={{ color: 'var(--gp-text-secondary)' }}>
                    ${ch.amt.toLocaleString()} ({ch.pct}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--gp-surface-alt)' }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${ch.pct}%`,
                      backgroundColor: 'var(--gp-accent-bright)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {experimentalForecasts && (
          <div
            className="p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 text-[12.5px]"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border-strong)',
            }}
          >
            <div>
              <div className="font-semibold" style={{ color: 'var(--gp-accent-bright)' }}>
                Extended {durationWeeks}-Week Compounding Projection
              </div>
              <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--gp-text-secondary)' }}>
                With AI Follow-up Sequences enabled: est.{' '}
                <strong className="tabular-nums" style={{ color: 'var(--gp-text-primary)' }}>
                  ${Math.round(projectedPipeline * 1.18).toLocaleString()}
                </strong>{' '}
                total influenced pipeline over {durationWeeks} weeks.
              </div>
            </div>
            <span
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold tabular-nums"
              style={{
                backgroundColor: 'var(--gp-positive-bg)',
                color: 'var(--gp-positive-text)',
              }}
            >
              Est. CAC ${Math.round(budget / Math.max(1, projectedLeads))}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
