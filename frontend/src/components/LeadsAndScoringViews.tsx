import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Target,
  Send,
  ArrowUpRight,
  Sliders,
  CheckCircle2,
  Mail,
  Building2,
} from 'lucide-react';
import { LeadRecord } from '../data/growthPilotData';

// Deal value contributes a capped, transparent bonus to the lead's base
// engagement/fit/recency score so new leads are not all assigned the same score.
const getDealValuePoints = (value: number): number => {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (value < 10000) return 1;
  if (value < 25000) return 3;
  if (value < 50000) return 6;
  if (value < 100000) return 10;
  if (value < 250000) return 14;
  return 18;
};

const calculateLeadScore = (
  dealValue: number,
  engagementPts = 31,
  fitPts = 28,
  recencyPts = 22
): number =>
  Math.min(99, engagementPts + fitPts + recencyPts + getDealValuePoints(dealValue));

interface LeadManagementViewProps {
  leads: LeadRecord[];
  searchQuery: string;
  onAddLead: (lead: Omit<LeadRecord, 'id'>) => void;
  onUpdateStage: (id: string, stage: LeadRecord['stage']) => void;
  onToggleAutoFollowUp: (id: string) => void;
  defaultRegion?: LeadRecord['region'];
  maskEmails?: boolean;
}

export const LeadManagementView: React.FC<LeadManagementViewProps> = ({
  leads,
  searchQuery,
  onAddLead,
  onUpdateStage,
  onToggleAutoFollowUp,
  defaultRegion = 'USA',
  maskEmails = false,
}) => {
  const [stageFilter, setStageFilter] = useState<'All' | LeadRecord['stage']>('All');
  const [selectedLeadId, setSelectedLeadId] = useState<string>(leads[0]?.id || '');
  const [showAddForm, setShowAddForm] = useState(false);

  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState('');
  const [formCompany, setFormCompany] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRegion, setFormRegion] = useState<LeadRecord['region']>(defaultRegion);
  const [formChannel, setFormChannel] = useState<LeadRecord['channel']>('LinkedIn');
  const [formDeal, setFormDeal] = useState('32000');

  useEffect(() => {
    setFormRegion(defaultRegion);
  }, [defaultRegion]);

  const formatLeadEmail = (email: string) => {
    if (!maskEmails) return email;
    const [local, domain] = email.split('@');
    if (!domain) return '***@redacted';
    const prefix = local.slice(0, 1) || '*';
    return `${prefix}***@${domain}`;
  };

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((l) => {
      const stageMatch = stageFilter === 'All' || l.stage === stageFilter;
      const queryMatch =
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.intentSignal.toLowerCase().includes(q) ||
        l.region.toLowerCase().includes(q);
      return stageMatch && queryMatch;
    });
  }, [leads, searchQuery, stageFilter]);

  const selectedLead =
    filteredLeads.find((l) => l.id === selectedLeadId) || filteredLeads[0] || null;

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formCompany.trim()) return;
    onAddLead({
      name: formName.trim(),
      role: formRole.trim() || 'Marketing Lead',
      company: formCompany.trim(),
      email: formEmail.trim() || 'contact@company.com',
      region: formRegion,
      channel: formChannel,
      stage: 'New',
      dealValue: Number(formDeal) || 25000,
      aiScore: calculateLeadScore(Number(formDeal) || 25000, 31, 28, 22),
      intentSignal: 'Inbound workspace signup · Pricing overview viewed',
      engagementPts: 31,
      fitPts: 28,
      recencyPts: 22,
      nextFollowUp: 'Tomorrow, 10:00 AM',
      autoFollowUpEnabled: true,
    });
    setFormName('');
    setFormRole('');
    setFormCompany('');
    setFormEmail('');
    setShowAddForm(false);
  };

  const stages: ('All' | LeadRecord['stage'])[] = [
    'All',
    'New',
    'Contacted',
    'Qualified',
    'Proposal',
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div
        className="rounded-[20px] p-4 border flex flex-wrap items-center justify-between gap-3"
        style={{
          backgroundColor: 'var(--gp-surface)',
          borderColor: 'var(--gp-border)',
        }}
      >
        <div className="flex items-center gap-1.5 flex-wrap">
          {stages.map((st) => {
            const active = stageFilter === st;
            return (
              <button
                key={st}
                onClick={() => setStageFilter(st)}
                className="px-3 py-1.5 rounded-xl text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: active ? 'var(--gp-accent)' : 'var(--gp-surface-alt)',
                  color: active ? '#FFFFFF' : 'var(--gp-text-secondary)',
                }}
              >
                {st}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12.5px] font-semibold text-white cursor-pointer whitespace-nowrap"
          style={{ backgroundColor: 'var(--gp-accent)' }}
        >
          <Plus size={14} />
          <span>Add Lead</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleCreateLead}
          className="rounded-[20px] p-5 border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          style={{
            backgroundColor: 'var(--gp-surface)',
            borderColor: 'var(--gp-border-strong)',
          }}
        >
          <input
            type="text"
            required
            placeholder="Full name"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            className="px-3 py-2 rounded-xl border text-[13px] outline-none"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-primary)',
            }}
          />
          <input
            type="text"
            required
            placeholder="Company"
            value={formCompany}
            onChange={(e) => setFormCompany(e.target.value)}
            className="px-3 py-2 rounded-xl border text-[13px] outline-none"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-primary)',
            }}
          />
          <input
            type="text"
            placeholder="Role (e.g. VP Growth)"
            value={formRole}
            onChange={(e) => setFormRole(e.target.value)}
            className="px-3 py-2 rounded-xl border text-[13px] outline-none"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-primary)',
            }}
          />
          <input
            type="email"
            placeholder="Work email"
            value={formEmail}
            onChange={(e) => setFormEmail(e.target.value)}
            className="px-3 py-2 rounded-xl border text-[13px] outline-none"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-primary)',
            }}
          />
          <select
            value={formRegion}
            onChange={(e) => setFormRegion(e.target.value as LeadRecord['region'])}
            className="px-3 py-2 rounded-xl border text-[13px] outline-none"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-primary)',
            }}
          >
            <option value="USA">USA</option>
            <option value="Canada">Canada</option>
            <option value="Europe">Europe</option>
            <option value="Japan">Japan</option>
          </select>
          <select
            value={formChannel}
            onChange={(e) => setFormChannel(e.target.value as LeadRecord['channel'])}
            className="px-3 py-2 rounded-xl border text-[13px] outline-none"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-primary)',
            }}
          >
            <option value="LinkedIn">LinkedIn</option>
            <option value="Organic Search">Organic Search</option>
            <option value="Email Outreach">Email Outreach</option>
            <option value="Paid Social">Paid Social</option>
          </select>
          <input
            type="number"
            placeholder="Est. Deal Value ($)"
            value={formDeal}
            onChange={(e) => setFormDeal(e.target.value)}
            className="px-3 py-2 rounded-xl border text-[13px] outline-none tabular-nums"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-primary)',
            }}
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 py-2 px-4 rounded-xl text-[13px] font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--gp-accent)' }}
            >
              Save Lead
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="py-2 px-3 rounded-xl border text-[13px] cursor-pointer"
              style={{
                borderColor: 'var(--gp-border)',
                color: 'var(--gp-text-secondary)',
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Split Layout: Lead Pipeline Table (8 cols) + Lead Intelligence Drawer (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div
          className="xl:col-span-8 rounded-[20px] border overflow-hidden"
          style={{
            backgroundColor: 'var(--gp-surface)',
            borderColor: 'var(--gp-border)',
          }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr
                  className="border-b text-[11.5px] font-semibold"
                  style={{
                    borderColor: 'var(--gp-border)',
                    color: 'var(--gp-text-muted)',
                    backgroundColor: 'var(--gp-surface-alt)',
                  }}
                >
                  <th className="py-3 px-4">Lead & Company</th>
                  <th className="py-3 px-3">Channel</th>
                  <th className="py-3 px-3">Stage</th>
                  <th className="py-3 px-3 text-right">Deal Value</th>
                  <th className="py-3 px-3 text-right">AI Score</th>
                  <th className="py-3 px-4 text-right">Auto Follow-up</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-[13px]"
                      style={{ color: 'var(--gp-text-muted)' }}
                    >
                      No leads match your current filter. Try clearing search or adding a new lead.
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead) => {
                    const isSelected = selectedLead?.id === lead.id;
                    return (
                      <tr
                        key={lead.id}
                        onClick={() => setSelectedLeadId(lead.id)}
                        className="border-b last:border-b-0 transition-colors cursor-pointer"
                        style={{
                          borderColor: 'var(--gp-border)',
                          backgroundColor: isSelected ? 'var(--gp-accent-soft)' : 'transparent',
                        }}
                      >
                        <td className="py-3 px-4">
                          <div className="text-[13.5px] font-semibold" style={{ color: 'var(--gp-text-primary)' }}>
                            {lead.name}
                          </div>
                          <div className="text-[11.5px]" style={{ color: 'var(--gp-text-muted)' }}>
                            {lead.role} · {lead.company}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-[12.5px]" style={{ color: 'var(--gp-text-secondary)' }}>
                          {lead.channel}
                        </td>
                        <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                          <select
                            value={lead.stage}
                            onChange={(e) =>
                              onUpdateStage(lead.id, e.target.value as LeadRecord['stage'])
                            }
                            className="px-2.5 py-1 rounded-lg border text-[12px] font-medium outline-none cursor-pointer"
                            style={{
                              backgroundColor: 'var(--gp-surface-alt)',
                              borderColor: 'var(--gp-border)',
                              color: 'var(--gp-text-primary)',
                            }}
                          >
                            <option value="New">New</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Qualified">Qualified</option>
                            <option value="Proposal">Proposal</option>
                          </select>
                        </td>
                        <td
                          className="py-3 px-3 text-right text-[13px] font-semibold tabular-nums"
                          style={{ color: 'var(--gp-text-primary)' }}
                        >
                          ${lead.dealValue.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-lg text-[12px] font-bold tabular-nums"
                            style={{
                              backgroundColor:
                                lead.aiScore >= 85
                                  ? 'var(--gp-positive-bg)'
                                  : 'var(--gp-surface-alt)',
                              color:
                                lead.aiScore >= 85
                                  ? 'var(--gp-positive-text)'
                                  : 'var(--gp-accent-bright)',
                            }}
                          >
                            {calculateLeadScore(lead.dealValue, lead.engagementPts, lead.fitPts, lead.recencyPts)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => onToggleAutoFollowUp(lead.id)}
                            className="px-2.5 py-1 rounded-lg text-[11.5px] font-semibold cursor-pointer transition-colors"
                            style={{
                              backgroundColor: lead.autoFollowUpEnabled
                                ? 'var(--gp-accent)'
                                : 'var(--gp-surface-alt)',
                              color: lead.autoFollowUpEnabled
                                ? '#FFFFFF'
                                : 'var(--gp-text-muted)',
                            }}
                          >
                            {lead.autoFollowUpEnabled ? 'Active' : 'Paused'}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Lead Detail Panel */}
        <div
          className="xl:col-span-4 rounded-[20px] p-5 border flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--gp-surface)',
            borderColor: 'var(--gp-border)',
          }}
        >
          {selectedLead ? (
            <>
              <div>
                <div className="flex items-start justify-between gap-3 pb-3 border-b" style={{ borderColor: 'var(--gp-border)' }}>
                  <div>
                    <div className="text-[11px] font-semibold" style={{ color: 'var(--gp-accent-bright)' }}>
                      {selectedLead.id} · {selectedLead.region}
                    </div>
                    <h3 className="font-display text-[18px] font-bold mt-0.5" style={{ color: 'var(--gp-text-primary)' }}>
                      {selectedLead.name}
                    </h3>
                    <p className="text-[12.5px]" style={{ color: 'var(--gp-text-secondary)' }}>
                      {selectedLead.role} at {selectedLead.company}
                    </p>
                  </div>
                  <div
                    className="px-3 py-1.5 rounded-xl text-center"
                    style={{
                      backgroundColor: 'var(--gp-positive-bg)',
                      color: 'var(--gp-positive-text)',
                    }}
                  >
                    <div className="text-[18px] font-bold tabular-nums leading-none">
                      {calculateLeadScore(selectedLead.dealValue, selectedLead.engagementPts, selectedLead.fitPts, selectedLead.recencyPts)}
                    </div>
                    <div className="text-[10px] font-semibold mt-0.5">AI Score</div>
                  </div>
                </div>

                <div className="flex flex-col gap-3 mt-4 text-[12.5px]">
                  <div className="flex items-center gap-2" style={{ color: 'var(--gp-text-secondary)' }}>
                    <Mail size={14} style={{ color: 'var(--gp-accent-bright)' }} />
                    <span>{formatLeadEmail(selectedLead.email)}</span>
                  </div>
                  <div className="flex items-center gap-2" style={{ color: 'var(--gp-text-secondary)' }}>
                    <Building2 size={14} style={{ color: 'var(--gp-accent-bright)' }} />
                    <span>Channel: {selectedLead.channel}</span>
                  </div>
                  <div
                    className="p-3 rounded-xl border mt-1"
                    style={{
                      backgroundColor: 'var(--gp-surface-alt)',
                      borderColor: 'var(--gp-border)',
                    }}
                  >
                    <div className="text-[11px] font-semibold mb-1" style={{ color: 'var(--gp-text-muted)' }}>
                      Latest Intent Signal
                    </div>
                    <div style={{ color: 'var(--gp-text-primary)' }}>
                      {selectedLead.intentSignal}
                    </div>
                  </div>

                  {/* Scoring Breakdown */}
                  <div className="flex flex-col gap-2 pt-2">
                    <div className="text-[11px] font-semibold" style={{ color: 'var(--gp-text-muted)' }}>
                      Score Attribution
                    </div>
                    <ScoreBar label="Engagement" val={selectedLead.engagementPts} max={40} />
                    <ScoreBar label="Firmographic Fit" val={selectedLead.fitPts} max={35} />
                    <ScoreBar label="Recency & Intent" val={selectedLead.recencyPts} max={25} />
                    <ScoreBar label="Deal Value" val={getDealValuePoints(selectedLead.dealValue)} max={18} />
                  </div>
                </div>
              </div>

              <div
                className="pt-3 border-t flex items-center justify-between text-[12px]"
                style={{ borderColor: 'var(--gp-border)' }}
              >
                <span style={{ color: 'var(--gp-text-muted)' }}>
                  Next touch: <strong style={{ color: 'var(--gp-text-primary)' }}>{selectedLead.nextFollowUp}</strong>
                </span>
                <button
                  onClick={() => onToggleAutoFollowUp(selectedLead.id)}
                  className="inline-flex items-center gap-1 font-semibold cursor-pointer"
                  style={{ color: 'var(--gp-accent-bright)' }}
                >
                  <Send size={12} />
                  <span>{selectedLead.autoFollowUpEnabled ? 'Pause Auto' : 'Enable Auto'}</span>
                </button>
              </div>
            </>
          ) : (
            <div className="text-[13px]" style={{ color: 'var(--gp-text-muted)' }}>
              Select a lead to inspect intelligence details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ScoreBar: React.FC<{ label: string; val: number; max: number }> = ({
  label,
  val,
  max,
}) => (
  <div>
    <div className="flex items-center justify-between text-[11.5px] mb-1">
      <span style={{ color: 'var(--gp-text-secondary)' }}>{label}</span>
      <span className="tabular-nums font-semibold" style={{ color: 'var(--gp-text-primary)' }}>
        {val}/{max}
      </span>
    </div>
    <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--gp-surface-alt)' }}>
      <div
        className="h-full rounded-full"
        style={{
          width: `${Math.min(100, (val / max) * 100)}%`,
          backgroundColor: 'var(--gp-accent-bright)',
        }}
      />
    </div>
  </div>
);

interface LeadScoringViewProps {
  leads: LeadRecord[];
  autoSyncScoring?: boolean;
}

export const LeadScoringView: React.FC<LeadScoringViewProps> = ({
  leads,
  autoSyncScoring = true,
}) => {
  const [engagementWeight, setEngagementWeight] = useState(40);
  const [fitWeight, setFitWeight] = useState(35);
  const [recencyWeight, setRecencyWeight] = useState(25);
  const [committedWeights, setCommittedWeights] = useState({
    engagement: 40,
    fit: 35,
    recency: 25,
  });

  const activeWeights = autoSyncScoring
    ? { engagement: engagementWeight, fit: fitWeight, recency: recencyWeight }
    : committedWeights;

  const hasPendingWeights =
    !autoSyncScoring &&
    (engagementWeight !== committedWeights.engagement ||
      fitWeight !== committedWeights.fit ||
      recencyWeight !== committedWeights.recency);

  const totalWeight =
    activeWeights.engagement + activeWeights.fit + activeWeights.recency || 1;

  const rankedLeads = useMemo(() => {
    return [...leads]
      .map((l) => {
        const normEng = (l.engagementPts / 40) * 100;
        const normFit = (l.fitPts / 35) * 100;
        const normRec = (l.recencyPts / 25) * 100;
        const behaviorScore = Math.round(
          (normEng * activeWeights.engagement +
            normFit * activeWeights.fit +
            normRec * activeWeights.recency) /
            totalWeight
        );
        const computed = behaviorScore + getDealValuePoints(l.dealValue);
        return { ...l, computedScore: Math.min(99, computed) };
      })
      .sort((a, b) => b.computedScore - a.computedScore);
  }, [leads, activeWeights, totalWeight]);

  const hotCount = rankedLeads.filter((l) => l.computedScore >= 85).length;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      {/* Left: Interactive Weight Configurator */}
      <div
        className="xl:col-span-5 rounded-[20px] p-5 border flex flex-col gap-5"
        style={{
          backgroundColor: 'var(--gp-surface)',
          borderColor: 'var(--gp-border)',
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl border flex items-center justify-center"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-accent-bright)',
            }}
          >
            <Sliders size={16} />
          </div>
          <div>
            <h2 className="font-display text-[16px] font-semibold" style={{ color: 'var(--gp-text-primary)' }}>
              AI Scoring Model Weights
            </h2>
            <p className="text-[12px]" style={{ color: 'var(--gp-text-muted)' }}>
              Adjust factor weights to re-rank pipeline priority live
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <WeightSlider
            label="Behavioral Engagement (Pricing visits, opens)"
            value={engagementWeight}
            onChange={setEngagementWeight}
          />
          <WeightSlider
            label="Firmographic Fit (Company size, industry, role)"
            value={fitWeight}
            onChange={setFitWeight}
          />
          <WeightSlider
            label="Recency & Buying Intent Signals"
            value={recencyWeight}
            onChange={setRecencyWeight}
          />
        </div>

        <div
          className="p-4 rounded-2xl border flex items-center justify-between"
          style={{
            backgroundColor: 'var(--gp-surface-alt)',
            borderColor: 'var(--gp-border)',
          }}
        >
          <div>
            <div className="text-[12px]" style={{ color: 'var(--gp-text-muted)' }}>
              High-Priority MQLs (Score ≥ 85)
            </div>
            <div className="font-display text-[24px] font-bold tabular-nums mt-0.5" style={{ color: 'var(--gp-text-primary)' }}>
              {hotCount} / {rankedLeads.length} Leads
            </div>
          </div>
          <CheckCircle2 size={24} style={{ color: 'var(--gp-accent-bright)' }} />
        </div>

        {!autoSyncScoring && (
          <button
            onClick={() =>
              setCommittedWeights({
                engagement: engagementWeight,
                fit: fitWeight,
                recency: recencyWeight,
              })
            }
            disabled={!hasPendingWeights}
            className="w-full py-2.5 px-4 rounded-xl text-[13px] font-semibold text-white cursor-pointer disabled:opacity-50 transition-opacity"
            style={{ backgroundColor: 'var(--gp-accent)' }}
          >
            {hasPendingWeights ? 'Apply Updated Scoring Weights' : 'Weights Synced'}
          </button>
        )}
      </div>

      {/* Right: Ranked Lead Leaderboard */}
      <div
        className="xl:col-span-7 rounded-[20px] p-5 border"
        style={{
          backgroundColor: 'var(--gp-surface)',
          borderColor: 'var(--gp-border)',
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <Target size={18} style={{ color: 'var(--gp-accent-bright)' }} />
            <h2 className="font-display text-[16px] font-semibold" style={{ color: 'var(--gp-text-primary)' }}>
              Live Ranked Leads
            </h2>
          </div>
          <span className="text-[12px]" style={{ color: 'var(--gp-text-muted)' }}>
            {autoSyncScoring
              ? 'Auto-synced to Follow-up Assistant'
              : hasPendingWeights
              ? 'Pending manual weight apply'
              : 'Manual sync active'}
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {rankedLeads.map((lead, idx) => (
            <div
              key={lead.id}
              className="p-3.5 rounded-2xl border flex items-center justify-between gap-4"
              style={{
                backgroundColor: 'var(--gp-surface-alt)',
                borderColor: 'var(--gp-border)',
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-7 h-7 rounded-lg text-[12px] font-bold tabular-nums flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: idx === 0 ? 'var(--gp-accent)' : 'var(--gp-surface)',
                    color: idx === 0 ? '#FFFFFF' : 'var(--gp-text-secondary)',
                  }}
                >
                  #{idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold truncate" style={{ color: 'var(--gp-text-primary)' }}>
                    {lead.name} · <span className="font-normal opacity-80">{lead.company}</span>
                  </div>
                  <div className="text-[11.5px] truncate" style={{ color: 'var(--gp-text-muted)' }}>
                    {lead.intentSignal}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[12.5px] font-medium tabular-nums hidden sm:inline" style={{ color: 'var(--gp-text-secondary)' }}>
                  ${lead.dealValue.toLocaleString()}
                </span>
                <span
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-xl text-[13px] font-bold tabular-nums"
                  style={{
                    backgroundColor:
                      lead.computedScore >= 85
                        ? 'var(--gp-positive-bg)'
                        : 'var(--gp-accent-soft)',
                    color:
                      lead.computedScore >= 85
                        ? 'var(--gp-positive-text)'
                        : 'var(--gp-accent-bright)',
                  }}
                >
                  {lead.computedScore} <ArrowUpRight size={12} />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const WeightSlider: React.FC<{
  label: string;
  value: number;
  onChange: (v: number) => void;
}> = ({ label, value, onChange }) => (
  <div>
    <div className="flex items-center justify-between text-[12.5px] mb-1.5">
      <span style={{ color: 'var(--gp-text-secondary)' }}>{label}</span>
      <span className="font-bold tabular-nums" style={{ color: 'var(--gp-accent-bright)' }}>
        {value}%
      </span>
    </div>
    <input
      type="range"
      min={5}
      max={70}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-[#3F6B58] cursor-pointer"
    />
  </div>
);
