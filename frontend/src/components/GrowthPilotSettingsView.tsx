import React, { useEffect, useState } from 'react';
import {
  User,
  Bot,
  Palette,
  MessageCircle,
  Mic,
  Database,
  ShieldCheck,
  SlidersHorizontal,
  ChevronRight,
  Check,
  LogOut,
  RotateCcw,
  Trash2,
  Volume2,
  Save,
  Sparkles,
} from 'lucide-react';
import { APP_THEMES, ThemeId } from '../theme/themes';
import {
  DEFAULT_GROWTHPILOT_SETTINGS,
  GrowthPilotSettings,
} from '../types/settings';
import { AuthUser } from '../lib/apiClient';

type SettingsSection =
  | 'general'
  | 'aiBehavior'
  | 'appearance'
  | 'chatPreferences'
  | 'voiceAudio'
  | 'memoryHistory'
  | 'privacySecurity'
  | 'advancedSettings';

interface GrowthPilotSettingsViewProps {
  settings: GrowthPilotSettings;
  onUpdateSettings: (next: GrowthPilotSettings) => void;
  onThemeChange: (id: ThemeId) => void;
  authUser: AuthUser | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onClearChatHistory: () => void;
  onOpenAiAssistant: () => void;
  chatMessagesCount: number;
  saving: boolean;
  sidebarExpanded: boolean;
  onToggleSidebar: () => void;
}

export const GrowthPilotSettingsView: React.FC<GrowthPilotSettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onThemeChange,
  authUser,
  onOpenAuth,
  onSignOut,
  onClearChatHistory,
  onOpenAiAssistant,
  chatMessagesCount,
  saving,
  sidebarExpanded,
  onToggleSidebar,
}) => {
  const [section, setSection] = useState<SettingsSection>('general');
  const [draft, setDraft] = useState<GrowthPilotSettings>(settings);
  const [dirty, setDirty] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setDraft(settings);
    setDirty(false);
  }, [settings]);

  const navItems: {
    id: SettingsSection;
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'general', label: 'General', icon: <User size={16} /> },
    { id: 'aiBehavior', label: 'AI Behavior', icon: <Bot size={16} /> },
    { id: 'appearance', label: 'Appearance', icon: <Palette size={16} /> },
    { id: 'chatPreferences', label: 'Chat Preferences', icon: <MessageCircle size={16} /> },
    { id: 'voiceAudio', label: 'Voice & Audio', icon: <Mic size={16} /> },
    { id: 'memoryHistory', label: 'Memory & History', icon: <Database size={16} /> },
    { id: 'privacySecurity', label: 'Privacy & Security', icon: <ShieldCheck size={16} /> },
    { id: 'advancedSettings', label: 'Advanced Settings', icon: <SlidersHorizontal size={16} /> },
  ];

  const notifySaved = (msg = 'Settings applied') => {
    setSavedNotice(msg);
    setTimeout(() => {
      setSavedNotice((prev) => (prev === msg ? null : prev));
    }, 1800);
  };

  const patchSection = <K extends keyof GrowthPilotSettings>(
    key: K,
    partial: Partial<GrowthPilotSettings[K]>,
    forceImmediate = false
  ) => {
    const next: GrowthPilotSettings = {
      ...draft,
      [key]: {
        ...draft[key],
        ...partial,
      },
    };
    setDraft(next);

    if (next.general.autoSaveWorkspaces || forceImmediate) {
      onUpdateSettings(next);
      setDirty(false);
      notifySaved();
    } else {
      setDirty(true);
    }
  };

  const handleManualSave = () => {
    onUpdateSettings(draft);
    setDirty(false);
    notifySaved('All changes saved');
  };

  const handleTestVoice = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      notifySaved('Speech synthesis is unavailable in this browser');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `GrowthPilot AI ready in ${draft.voiceAudio.voicePersona} mode. Your active pipeline is tracking smoothly.`
    );
    utterance.rate = draft.voiceAudio.speechRate || 1.0;
    utterance.pitch =
      draft.voiceAudio.voicePersona === 'Warm Coach'
        ? 1.08
        : draft.voiceAudio.voicePersona === 'Executive Brief'
        ? 0.94
        : 1.0;
    window.speechSynthesis.speak(utterance);
    notifySaved(`Playing ${draft.voiceAudio.voicePersona} sample`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left Settings Sidebar matching user's reference screenshot */}
      <div
        className="lg:col-span-4 rounded-[22px] border p-4 flex flex-col justify-between"
        style={{
          backgroundColor: 'var(--gp-surface)',
          borderColor: 'var(--gp-border)',
        }}
      >
        <div>
          <div
            className="flex items-center justify-between px-3 pb-3 mb-3 border-b"
            style={{ borderColor: 'var(--gp-border)' }}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--gp-accent-soft)',
                  color: 'var(--gp-accent-bright)',
                }}
              >
                <Bot size={17} />
              </div>
              <span
                className="font-display text-[15px] font-bold"
                style={{ color: 'var(--gp-text-primary)' }}
              >
                GrowthPilot AI
              </span>
            </div>
            <span className="text-[11px] font-medium" style={{ color: 'var(--gp-accent-bright)' }}>
              {saving ? 'Saving...' : savedNotice || (dirty ? 'Unsaved' : 'Synced')}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active
                      ? 'var(--gp-accent-soft)'
                      : 'transparent',
                    color: active
                      ? 'var(--gp-text-primary)'
                      : 'var(--gp-text-secondary)',
                    border: active
                      ? '1px solid var(--gp-border-strong)'
                      : '1px solid transparent',
                  }}
                >
                  <span className="flex items-center gap-3">
                    <span style={{ color: active ? 'var(--gp-accent-bright)' : 'inherit' }}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  <ChevronRight
                    size={14}
                    style={{
                      color: active ? 'var(--gp-accent-bright)' : 'var(--gp-text-muted)',
                    }}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="mt-5 pt-4 border-t flex items-center justify-between gap-2 px-2"
          style={{ borderColor: 'var(--gp-border)' }}
        >
          <div className="min-w-0">
            <div className="text-[12px] font-semibold truncate" style={{ color: 'var(--gp-text-primary)' }}>
              {authUser ? authUser.displayName : 'Local Preview'}
            </div>
            <div className="text-[11px] truncate" style={{ color: 'var(--gp-text-muted)' }}>
              {authUser ? authUser.email : 'Sign in for private cloud sync'}
            </div>
          </div>
          {authUser ? (
            <button
              type="button"
              onClick={onSignOut}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11.5px] font-medium cursor-pointer shrink-0"
              style={{
                borderColor: 'var(--gp-border)',
                color: 'var(--gp-text-secondary)',
              }}
            >
              <LogOut size={12} />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-3 py-1.5 rounded-lg text-[11.5px] font-semibold text-white cursor-pointer shrink-0"
              style={{ backgroundColor: 'var(--gp-accent)' }}
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Right Settings Configuration Panel */}
      <div
        className="lg:col-span-8 rounded-[22px] border p-6 flex flex-col justify-between gap-5"
        style={{
          backgroundColor: 'var(--gp-surface)',
          borderColor: 'var(--gp-border)',
        }}
      >
        <div className="flex flex-col gap-5">
          {section === 'general' && (
            <>
              <SectionHeader
                title="General"
                subtitle="Workspace identity, regional defaults, date display, and KPI number formatting"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInputRow
                  label="Default Workspace Name"
                  value={draft.general.workspaceTitle}
                  onChange={(v) => patchSection('general', { workspaceTitle: v })}
                />
                <SelectRow
                  label="Primary Target Region"
                  value={draft.general.defaultRegion}
                  options={['USA', 'Canada', 'Europe', 'Japan']}
                  onChange={(v) =>
                    patchSection('general', {
                      defaultRegion: v as GrowthPilotSettings['general']['defaultRegion'],
                    })
                  }
                />
                <SelectRow
                  label="Date Display Format"
                  value={draft.general.dateFormat}
                  options={['DD MMM YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD']}
                  onChange={(v) =>
                    patchSection('general', {
                      dateFormat: v as GrowthPilotSettings['general']['dateFormat'],
                    })
                  }
                />
              </div>
              <ToggleRow
                label="Compact Metric Numbers"
                description="Format Dashboard KPI figures as $380K and +5.3K instead of full digits"
                checked={draft.general.compactNumbers}
                onChange={(v) => patchSection('general', { compactNumbers: v })}
              />
              <ToggleRow
                label="Auto-Save Settings Changes"
                description="Apply every toggle immediately (turn off to batch edits and save manually)"
                checked={draft.general.autoSaveWorkspaces}
                onChange={(v) => patchSection('general', { autoSaveWorkspaces: v }, true)}
              />
            </>
          )}

          {section === 'aiBehavior' && (
            <>
              <SectionHeader
                title="AI Behavior"
                subtitle="Control Gemini model reasoning depth, response style, and live database grounding"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <SelectRow
                  label="Gemini Model"
                  value={draft.aiBehavior.modelTier}
                  options={['gemini-4-hydrogen', 'gemini-3.5-flash-lite']}
                  onChange={(v) =>
                    patchSection('aiBehavior', {
                      modelTier: v as GrowthPilotSettings['aiBehavior']['modelTier'],
                    })
                  }
                />
                <SelectRow
                  label="Response Style"
                  value={draft.aiBehavior.responseStyle}
                  options={['Balanced', 'Concise', 'Detailed Executive']}
                  onChange={(v) =>
                    patchSection('aiBehavior', {
                      responseStyle: v as GrowthPilotSettings['aiBehavior']['responseStyle'],
                    })
                  }
                />
                <SelectRow
                  label="Reasoning Depth"
                  value={draft.aiBehavior.thinkingDepth}
                  options={['LOW', 'MEDIUM', 'HIGH']}
                  onChange={(v) =>
                    patchSection('aiBehavior', {
                      thinkingDepth: v as GrowthPilotSettings['aiBehavior']['thinkingDepth'],
                    })
                  }
                />
              </div>

              <div>
                <label
                  className="block text-[12.5px] font-semibold mb-1.5"
                  style={{ color: 'var(--gp-text-primary)' }}
                >
                  Custom GrowthPilot AI Instructions
                </label>
                <textarea
                  rows={3}
                  value={draft.aiBehavior.customSystemPrompt}
                  onChange={(e) =>
                    patchSection('aiBehavior', { customSystemPrompt: e.target.value })
                  }
                  className="w-full p-3 rounded-xl border text-[13px] outline-none"
                  style={{
                    backgroundColor: 'var(--gp-surface-alt)',
                    borderColor: 'var(--gp-border)',
                    color: 'var(--gp-text-primary)',
                  }}
                />
              </div>

              <ToggleRow
                label="Ground Answers in Live Database Metrics"
                description="Let Gemini AI inspect your private PostgreSQL leads, AI scores, and scheduled posts"
                checked={draft.aiBehavior.groundingWithWorkspaceData}
                onChange={(v) =>
                  patchSection('aiBehavior', { groundingWithWorkspaceData: v })
                }
              />
              <ToggleRow
                label="Auto-Sync Lead Scoring Weights"
                description="Apply weight slider changes automatically inside AI Lead Scoring"
                checked={draft.aiBehavior.leadScoringAutoSync}
                onChange={(v) =>
                  patchSection('aiBehavior', { leadScoringAutoSync: v })
                }
              />

              <div>
                <button
                  type="button"
                  onClick={onOpenAiAssistant}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[12.5px] font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--gp-accent)' }}
                >
                  <Sparkles size={14} />
                  <span>Open AI Assistant with These Rules</span>
                </button>
              </div>
            </>
          )}

          {section === 'appearance' && (
            <>
              <SectionHeader
                title="Appearance"
                subtitle="Runtime theme switcher, mini icon rail visibility, and layout density"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {Object.values(APP_THEMES).map((theme) => {
                  const active = theme.id === draft.appearance.themeId;
                  return (
                    <button
                      type="button"
                      key={theme.id}
                      onClick={() => {
                        onThemeChange(theme.id);
                        setDraft((prev) => ({
                          ...prev,
                          appearance: { ...prev.appearance, themeId: theme.id },
                        }));
                        notifySaved(`Theme switched to ${theme.name}`);
                      }}
                      className="p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3"
                      style={{
                        backgroundColor: active
                          ? 'var(--gp-accent-soft)'
                          : 'var(--gp-surface-alt)',
                        borderColor: active
                          ? 'var(--gp-accent-bright)'
                          : 'var(--gp-border)',
                      }}
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="font-display text-[14px] font-bold"
                            style={{ color: 'var(--gp-text-primary)' }}
                          >
                            {theme.name}
                          </span>
                          {active && (
                            <Check size={14} style={{ color: 'var(--gp-accent-bright)' }} />
                          )}
                        </div>
                        <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--gp-text-muted)' }}>
                          {theme.subtitle}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {theme.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="w-4 h-4 rounded-md border"
                            style={{
                              backgroundColor: hex,
                              borderColor: 'rgba(255,255,255,0.2)',
                            }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
              <SelectRow
                label="Interface Density"
                value={draft.appearance.density}
                options={['Comfortable', 'Compact']}
                onChange={(v) =>
                  patchSection('appearance', {
                    density: v as GrowthPilotSettings['appearance']['density'],
                  })
                }
              />
              <ToggleRow
                label="Minimize Navigation Side Menu"
                description="Collapse the left menu to compact icons when extra workspace room is needed"
                checked={!sidebarExpanded}
                onChange={() => onToggleSidebar()}
              />
              <ToggleRow
                label="Enable Smooth UI Transitions"
                description="Animate hover states, chart highlights, and panel transitions"
                checked={draft.appearance.animationsEnabled}
                onChange={(v) => patchSection('appearance', { animationsEnabled: v })}
              />
            </>
          )}

          {section === 'chatPreferences' && (
            <>
              <SectionHeader
                title="Chat Preferences"
                subtitle="Choose how the GrowthPilot AI Assistant behaves inside your workspace"
              />
              <SelectRow
                label="Assistant Role Mode"
                value={draft.chatPreferences.assistantMode}
                options={['Business Growth Pilot', 'Standalone Q&A']}
                onChange={(v) =>
                  patchSection('chatPreferences', {
                    assistantMode: v as GrowthPilotSettings['chatPreferences']['assistantMode'],
                  })
                }
              />
              <ToggleRow
                label="Show Suggested Verification Prompts"
                description="Display quick starter questions inside empty chat threads"
                checked={draft.chatPreferences.showSuggestedPrompts}
                onChange={(v) =>
                  patchSection('chatPreferences', { showSuggestedPrompts: v })
                }
              />
              <ToggleRow
                label="Cite Live Workspace Numbers"
                description="Instruct AI to reference exact lead scores, revenue, and post counts"
                checked={draft.chatPreferences.citeLiveMetrics}
                onChange={(v) =>
                  patchSection('chatPreferences', { citeLiveMetrics: v })
                }
              />
              <ToggleRow
                label="Show Grounding & Model Summary on Replies"
                description="Display which Gemini model and database context answered each question"
                checked={draft.chatPreferences.showConfidenceSummary}
                onChange={(v) =>
                  patchSection('chatPreferences', { showConfidenceSummary: v })
                }
              />
              <ToggleRow
                label="Press Enter to Send"
                description="Submit assistant questions with the Enter key"
                checked={draft.chatPreferences.enterToSend}
                onChange={(v) =>
                  patchSection('chatPreferences', { enterToSend: v })
                }
              />
            </>
          )}

          {section === 'voiceAudio' && (
            <>
              <SectionHeader
                title="Voice & Audio"
                subtitle="Configure microphone dictation and spoken AI replies"
              />
              <ToggleRow
                label="Enable Voice Input Microphone"
                description="Show dictation mic inside the GrowthPilot AI chat box"
                checked={draft.voiceAudio.voiceInputEnabled}
                onChange={(v) =>
                  patchSection('voiceAudio', { voiceInputEnabled: v })
                }
              />
              <ToggleRow
                label="Read Assistant Replies Aloud"
                description="Enable spoken AI responses and Listen controls on assistant messages"
                checked={draft.voiceAudio.voiceOutputEnabled}
                onChange={(v) =>
                  patchSection('voiceAudio', { voiceOutputEnabled: v })
                }
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SelectRow
                  label="Voice Persona"
                  value={draft.voiceAudio.voicePersona}
                  options={['Calm Strategist', 'Executive Brief', 'Warm Coach']}
                  onChange={(v) =>
                    patchSection('voiceAudio', {
                      voicePersona: v as GrowthPilotSettings['voiceAudio']['voicePersona'],
                    })
                  }
                />
                <div>
                  <div className="flex justify-between text-[12.5px] font-medium mb-1.5">
                    <span style={{ color: 'var(--gp-text-secondary)' }}>Speech Rate</span>
                    <span className="tabular-nums font-bold" style={{ color: 'var(--gp-accent-bright)' }}>
                      {draft.voiceAudio.speechRate.toFixed(1)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.7}
                    max={1.5}
                    step={0.1}
                    value={draft.voiceAudio.speechRate}
                    onChange={(e) =>
                      patchSection('voiceAudio', {
                        speechRate: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#3F6B58] cursor-pointer"
                  />
                </div>
              </div>
              <div>
                <button
                  type="button"
                  onClick={handleTestVoice}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-[12.5px] font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--gp-surface-alt)',
                    borderColor: 'var(--gp-border-strong)',
                    color: 'var(--gp-text-primary)',
                  }}
                >
                  <Volume2 size={14} style={{ color: 'var(--gp-accent-bright)' }} />
                  <span>Test Voice Preview</span>
                </button>
              </div>
            </>
          )}

          {section === 'memoryHistory' && (
            <>
              <SectionHeader
                title="Memory & History"
                subtitle="Control conversation persistence in PostgreSQL and context recall"
              />
              <ToggleRow
                label="Remember Business & Campaign Context"
                description="Allow GrowthPilot AI to include your live pipeline and campaign metrics in prompts"
                checked={draft.memoryHistory.rememberBusinessContext}
                onChange={(v) =>
                  patchSection('memoryHistory', { rememberBusinessContext: v })
                }
              />
              <ToggleRow
                label="Save Chat History to Private Database"
                description="Store your Q&A threads securely under your signed-in account"
                checked={draft.memoryHistory.saveChatHistory}
                onChange={(v) =>
                  patchSection('memoryHistory', { saveChatHistory: v })
                }
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-[12.5px] font-medium mb-1.5">
                    <span style={{ color: 'var(--gp-text-secondary)' }}>Context Window</span>
                    <span className="tabular-nums font-bold" style={{ color: 'var(--gp-accent-bright)' }}>
                      {draft.memoryHistory.contextWindowMessages} messages
                    </span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={24}
                    step={2}
                    value={draft.memoryHistory.contextWindowMessages}
                    onChange={(e) =>
                      patchSection('memoryHistory', {
                        contextWindowMessages: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#3F6B58] cursor-pointer"
                  />
                </div>
                <SelectRow
                  label="History Retention (Days)"
                  value={String(draft.memoryHistory.retentionDays)}
                  options={['30', '90', '365']}
                  onChange={(v) =>
                    patchSection('memoryHistory', {
                      retentionDays: Number(v) as 30 | 90 | 365,
                    })
                  }
                />
              </div>
              <div
                className="p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3"
                style={{
                  backgroundColor: 'var(--gp-surface-alt)',
                  borderColor: 'var(--gp-border)',
                }}
              >
                <div className="text-[12.5px]" style={{ color: 'var(--gp-text-secondary)' }}>
                  Stored thread messages:{' '}
                  <strong className="tabular-nums" style={{ color: 'var(--gp-text-primary)' }}>
                    {chatMessagesCount}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={onClearChatHistory}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-[12.5px] font-semibold cursor-pointer"
                  style={{
                    borderColor: 'rgba(220, 38, 38, 0.4)',
                    color: '#FCA5A5',
                    backgroundColor: 'rgba(220, 38, 38, 0.08)',
                  }}
                >
                  <Trash2 size={14} />
                  <span>Clear Stored Chat History</span>
                </button>
              </div>
            </>
          )}

          {section === 'privacySecurity' && (
            <>
              <SectionHeader
                title="Privacy & Security"
                subtitle="Account isolation, PII redaction, and automatic inactivity workspace locking"
              />
              <ToggleRow
                label="Private Workspace Isolation"
                description="Scope all leads, reports, settings, and AI chats strictly to your authenticated user ID"
                checked={draft.privacySecurity.privateWorkspaceMode}
                onChange={(v) =>
                  patchSection('privacySecurity', { privateWorkspaceMode: v })
                }
              />
              <ToggleRow
                label="Mask Email Addresses in Tables & Exports"
                description="Automatically redact lead email addresses in Lead Management and CSV downloads"
                checked={draft.privacySecurity.maskPiiInExports}
                onChange={(v) =>
                  patchSection('privacySecurity', { maskPiiInExports: v })
                }
              />
              <ToggleRow
                label="Require Sign-In Gate on Launch"
                description="Prompt for credentials before revealing dashboard data when launching the app"
                checked={draft.privacySecurity.requireSignInOnLaunch}
                onChange={(v) =>
                  patchSection('privacySecurity', { requireSignInOnLaunch: v })
                }
              />
              <SelectRow
                label="Auto-Lock Inactivity Timeout (Minutes)"
                value={String(draft.privacySecurity.autoLockMinutes)}
                options={['0', '15', '30', '60']}
                onChange={(v) =>
                  patchSection('privacySecurity', {
                    autoLockMinutes: Number(v) as 0 | 15 | 30 | 60,
                  })
                }
              />
              <div
                className="p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3"
                style={{
                  backgroundColor: 'var(--gp-surface-alt)',
                  borderColor: 'var(--gp-border)',
                }}
              >
                <div>
                  <div className="text-[13px] font-semibold" style={{ color: 'var(--gp-text-primary)' }}>
                    {authUser
                      ? `Signed in as ${authUser.displayName} (${authUser.authProvider})`
                      : 'Not signed in yet'}
                  </div>
                  <div className="text-[11.5px]" style={{ color: 'var(--gp-text-muted)' }}>
                    {authUser
                      ? 'Your workspace data is isolated and persisted in PostgreSQL.'
                      : 'Sign in or create an account to lock your workspace.'}
                  </div>
                </div>
                {authUser ? (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="px-3.5 py-2 rounded-xl border text-[12.5px] font-semibold cursor-pointer"
                    style={{
                      borderColor: 'var(--gp-border-strong)',
                      color: 'var(--gp-text-primary)',
                    }}
                  >
                    Lock & Sign Out
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="px-4 py-2 rounded-xl text-[12.5px] font-semibold text-white cursor-pointer"
                    style={{ backgroundColor: 'var(--gp-accent)' }}
                  >
                    Sign In / Sign Up
                  </button>
                )}
              </div>
            </>
          )}

          {section === 'advancedSettings' && (
            <>
              <SectionHeader
                title="Advanced Settings"
                subtitle="Request timeout thresholds, alert triggers, CSV headers, and configuration reset"
              />
              <div>
                <div className="flex justify-between text-[12.5px] font-medium mb-1.5">
                  <span style={{ color: 'var(--gp-text-secondary)' }}>AI Request Timeout</span>
                  <span className="tabular-nums font-bold" style={{ color: 'var(--gp-accent-bright)' }}>
                    {draft.advancedSettings.apiTimeoutSeconds}s
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={60}
                  step={5}
                  value={draft.advancedSettings.apiTimeoutSeconds}
                  onChange={(e) =>
                    patchSection('advancedSettings', {
                      apiTimeoutSeconds: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#3F6B58] cursor-pointer"
                />
              </div>
              <ToggleRow
                label="Enable Real-Time Lead Intent Alerts"
                description="Show live notification badges and growth alert feed in the top bar"
                checked={draft.advancedSettings.webhookAlertsEnabled}
                onChange={(v) =>
                  patchSection('advancedSettings', { webhookAlertsEnabled: v })
                }
              />
              <ToggleRow
                label="Experimental Multi-Channel Forecasts"
                description="Enable extended 12-week ROAS forecast projections in Campaign Generator"
                checked={draft.advancedSettings.experimentalCampaignForecasts}
                onChange={(v) =>
                  patchSection('advancedSettings', {
                    experimentalCampaignForecasts: v,
                  })
                }
              />
              <ToggleRow
                label="Include Workspace Summary Header in CSV Exports"
                description="Prepend workspace name, date, and total lead count to downloaded CSV reports"
                checked={draft.advancedSettings.includeWorkspaceSummaryInExports}
                onChange={(v) =>
                  patchSection('advancedSettings', {
                    includeWorkspaceSummaryInExports: v,
                  })
                }
              />
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraft(DEFAULT_GROWTHPILOT_SETTINGS);
                    onUpdateSettings(DEFAULT_GROWTHPILOT_SETTINGS);
                    onThemeChange(DEFAULT_GROWTHPILOT_SETTINGS.appearance.themeId);
                    setDirty(false);
                    notifySaved('Settings reset to defaults');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-[12.5px] font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--gp-surface-alt)',
                    borderColor: 'var(--gp-border-strong)',
                    color: 'var(--gp-text-primary)',
                  }}
                >
                  <RotateCcw size={14} />
                  <span>Reset All Settings to Default</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Manual Save Footer when Auto-Save is turned off */}
        {!draft.general.autoSaveWorkspaces && (
          <div
            className="pt-4 border-t flex items-center justify-between gap-3"
            style={{ borderColor: 'var(--gp-border)' }}
          >
            <span className="text-[12px]" style={{ color: 'var(--gp-text-muted)' }}>
              {dirty ? 'You have unsaved changes' : 'All settings are up to date'}
            </span>
            <button
              type="button"
              onClick={handleManualSave}
              disabled={!dirty}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[12.5px] font-semibold text-white cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: 'var(--gp-accent)' }}
            >
              <Save size={14} />
              <span>Save Changes</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const SectionHeader: React.FC<{ title: string; subtitle: string }> = ({
  title,
  subtitle,
}) => (
  <div className="pb-3 border-b" style={{ borderColor: 'var(--gp-border)' }}>
    <h2
      className="font-display text-[18px] font-bold"
      style={{ color: 'var(--gp-text-primary)' }}
    >
      {title}
    </h2>
    <p className="text-[12.5px] mt-0.5" style={{ color: 'var(--gp-text-muted)' }}>
      {subtitle}
    </p>
  </div>
);

const ToggleRow: React.FC<{
  label: string;
  description: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}> = ({ label, description, checked, onChange }) => (
  <div
    className="p-3.5 rounded-2xl border flex items-center justify-between gap-4"
    style={{
      backgroundColor: 'var(--gp-surface-alt)',
      borderColor: 'var(--gp-border)',
    }}
  >
    <div>
      <div className="text-[13.5px] font-semibold" style={{ color: 'var(--gp-text-primary)' }}>
        {label}
      </div>
      <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--gp-text-muted)' }}>
        {description}
      </div>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 flex items-center"
      style={{
        backgroundColor: checked ? 'var(--gp-accent)' : 'var(--gp-border-strong)',
        justifyContent: checked ? 'flex-end' : 'flex-start',
      }}
    >
      <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
    </button>
  </div>
);

const TextInputRow: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
}> = ({ label, value, onChange }) => (
  <div>
    <label
      className="block text-[12px] font-medium mb-1"
      style={{ color: 'var(--gp-text-secondary)' }}
    >
      {label}
    </label>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 rounded-xl border text-[13px] outline-none"
      style={{
        backgroundColor: 'var(--gp-surface-alt)',
        borderColor: 'var(--gp-border)',
        color: 'var(--gp-text-primary)',
      }}
    />
  </div>
);

const SelectRow: React.FC<{
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}> = ({ label, value, options, onChange }) => (
  <div>
    <label
      className="block text-[12px] font-medium mb-1"
      style={{ color: 'var(--gp-text-secondary)' }}
    >
      {label}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 rounded-xl border text-[13px] outline-none cursor-pointer"
      style={{
        backgroundColor: 'var(--gp-surface-alt)',
        borderColor: 'var(--gp-border)',
        color: 'var(--gp-text-primary)',
      }}
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  </div>
);
