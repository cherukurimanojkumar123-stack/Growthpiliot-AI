
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, X } from 'lucide-react';
import {
  DateRangePreset,
  FollowUpSequence,
  INITIAL_LEADS,
  INITIAL_SEQUENCES,
  INITIAL_SOCIAL_POSTS,
  INITIAL_WORKSPACES,
  LeadRecord,
  NavView,
  SocialPost,
  WorkspaceItem,
} from './data/growthPilotData';
import { APP_THEMES, ThemeId, applyThemeToDocument } from './theme/themes';
import {
  DEFAULT_GROWTHPILOT_SETTINGS,
  GrowthPilotSettings,
} from './types/settings';
import { logOutFirebase } from './lib/firebase';
import {
  AuthUser,
  ChatMessageItem,
  apiFetch,
  fetchWorkspaceBundle,
  setInMemorySessionToken,
} from './lib/apiClient';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import {
  LeadManagementView,
  LeadScoringView,
} from './components/LeadsAndScoringViews';
import {
  AiCampaignGeneratorView,
  AiContentAssistantView,
  FollowUpAssistantView,
} from './components/AutomationAndContentViews';
import {
  HelpView,
  ReportsView,
  SocialPlannerView,
  UpgradeModal,
} from './components/PlannerReportsSettingsViews';
import { GrowthPilotSettingsView } from './components/GrowthPilotSettingsView';
import { AiAssistantPanel } from './components/AiAssistantPanel';
import { AuthScreen } from './components/AuthScreen';

const THEME_STORAGE_KEY = 'growthpilot-theme-id';
const SETTINGS_STORAGE_KEY = 'growthpilot-settings-v1';
const LOCAL_DATA_KEYS = { workspaces: 'growthpilot-local-workspaces-v1', leads: 'growthpilot-local-leads-v1', sequences: 'growthpilot-local-sequences-v1', socialPosts: 'growthpilot-local-social-posts-v1', chatMessages: 'growthpilot-local-chat-messages-v1' };
function readLocalData<T>(key: string, fallback: T): T { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; } }

function mergeSettings(
  raw: Partial<GrowthPilotSettings> | null | undefined
): GrowthPilotSettings {
  return {
    general: { ...DEFAULT_GROWTHPILOT_SETTINGS.general, ...(raw?.general || {}) },
    aiBehavior: { ...DEFAULT_GROWTHPILOT_SETTINGS.aiBehavior, ...(raw?.aiBehavior || {}) },
    appearance: { ...DEFAULT_GROWTHPILOT_SETTINGS.appearance, ...(raw?.appearance || {}) },
    chatPreferences: { ...DEFAULT_GROWTHPILOT_SETTINGS.chatPreferences, ...(raw?.chatPreferences || {}) },
    voiceAudio: { ...DEFAULT_GROWTHPILOT_SETTINGS.voiceAudio, ...(raw?.voiceAudio || {}) },
    memoryHistory: { ...DEFAULT_GROWTHPILOT_SETTINGS.memoryHistory, ...(raw?.memoryHistory || {}) },
    privacySecurity: { ...DEFAULT_GROWTHPILOT_SETTINGS.privacySecurity, ...(raw?.privacySecurity || {}) },
    advancedSettings: { ...DEFAULT_GROWTHPILOT_SETTINGS.advancedSettings, ...(raw?.advancedSettings || {}) },
  };
}

export default function App() {
  const [settings, setSettings] = useState<GrowthPilotSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        return mergeSettings(JSON.parse(saved) as Partial<GrowthPilotSettings>);
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_GROWTHPILOT_SETTINGS;
  });

  const [themeId, setThemeId] = useState<ThemeId>(() => {
    try {
      const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings) as Partial<GrowthPilotSettings>;
        if (parsed.appearance?.themeId && APP_THEMES[parsed.appearance.themeId]) {
          return parsed.appearance.themeId;
        }
      }
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
      return saved && APP_THEMES[saved] ? saved : 'mist-moss';
    } catch {
      return 'mist-moss';
    }
  });

  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [previewBypass, setPreviewBypass] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);

  const [workspaces, setWorkspaces] = useState<WorkspaceItem[]>(() => readLocalData(LOCAL_DATA_KEYS.workspaces, INITIAL_WORKSPACES));
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(INITIAL_WORKSPACES[0].id);

  const [datePreset, setDatePreset] = useState<DateRangePreset>('30d');
  const [searchQuery, setSearchQuery] = useState('');
  const [unreadReportsCount, setUnreadReportsCount] = useState(2);

  const [leads, setLeads] = useState<LeadRecord[]>(() => readLocalData(LOCAL_DATA_KEYS.leads, INITIAL_LEADS));
  const [sequences, setSequences] = useState<FollowUpSequence[]>(() => readLocalData(LOCAL_DATA_KEYS.sequences, INITIAL_SEQUENCES));
  const [socialPosts, setSocialPosts] = useState<SocialPost[]>(() => readLocalData(LOCAL_DATA_KEYS.socialPosts, INITIAL_SOCIAL_POSTS));
  const [chatMessages, setChatMessages] = useState<ChatMessageItem[]>(() => readLocalData(LOCAL_DATA_KEYS.chatMessages, []));

  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    applyThemeToDocument(themeId);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeId);
    } catch {
      // Ignore storage errors
    }
  }, [themeId]);

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-animations',
      settings.appearance.animationsEnabled ? 'on' : 'off'
    );
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  // Guest data persists only in this browser/app installation.
  useEffect(() => { try { localStorage.setItem(LOCAL_DATA_KEYS.workspaces, JSON.stringify(workspaces)); } catch { showToast('Device storage is full; workspace changes may not persist.'); } }, [workspaces]);
  useEffect(() => { try { localStorage.setItem(LOCAL_DATA_KEYS.leads, JSON.stringify(leads)); } catch { showToast('Device storage is full; lead changes may not persist.'); } }, [leads]);
  useEffect(() => { try { localStorage.setItem(LOCAL_DATA_KEYS.sequences, JSON.stringify(sequences)); } catch { showToast('Device storage is full; sequence changes may not persist.'); } }, [sequences]);
  useEffect(() => { try { localStorage.setItem(LOCAL_DATA_KEYS.socialPosts, JSON.stringify(socialPosts)); } catch { showToast('Device storage is full; post changes may not persist.'); } }, [socialPosts]);
  useEffect(() => { try { localStorage.setItem(LOCAL_DATA_KEYS.chatMessages, JSON.stringify(chatMessages)); } catch { showToast('Device storage is full; chat history may not persist.'); } }, [chatMessages]);

  const activeSyncUidRef = useRef<string | null>(null);

  const loadAuthenticatedWorkspace = async (user: AuthUser) => {
    if (activeSyncUidRef.current === user.uid) return;

    activeSyncUidRef.current = user.uid;
    setAuthUser(user);
    setAuthModalOpen(false);
    setPreviewBypass(false);

    try {
      const bundle = await fetchWorkspaceBundle();
      const merged = mergeSettings(bundle.settings);

      setSettings(merged);

      if (merged.appearance?.themeId) {
        setThemeId(merged.appearance.themeId);
      }

      const uniqueLeads = Array.from(
        new Map(bundle.leads.map((l) => [l.id, l])).values()
      );

      const uniquePosts = Array.from(
        new Map(bundle.posts.map((p) => [p.id, p])).values()
      );

      setLeads(uniqueLeads);
      setSocialPosts(uniquePosts);
      setChatMessages(bundle.messages);
    } catch (err) {
      activeSyncUidRef.current = null;
      console.error('Failed to load workspace bundle:', err);
    }
  };

  // Guest mode: no sign-in or remote workspace session is restored.

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === activeWorkspaceId) || workspaces[0],
    [workspaces, activeWorkspaceId]
  );

  const avgAiScore = useMemo(() => {
    if (!leads.length) return 0;

    return Math.round(
      leads.reduce((sum, l) => sum + l.aiScore, 0) / leads.length
    );
  }, [leads]);

  const activeSequencesCount = useMemo(
    () => sequences.filter((s) => s.active).length,
    [sequences]
  );

  const scheduledPostsCount = useMemo(
    () => socialPosts.filter((p) => p.status === 'Scheduled').length,
    [socialPosts]
  );

  const handleThemeChange = async (id: ThemeId) => {
    setThemeId(id);

    const updated: GrowthPilotSettings = {
      ...settings,
      appearance: {
        ...settings.appearance,
        themeId: id,
      },
    };

    setSettings(updated);

    if (authUser) {
      try {
        await apiFetch('/api/settings', {
          method: 'PUT',
          body: JSON.stringify({ settings: updated }),
        });
      } catch {
        // Ignore transient sync error
      }
    }
  };

  const handleUpdateSettings = async (next: GrowthPilotSettings) => {
    setSettings(next);

    if (next.appearance.themeId !== themeId) {
      setThemeId(next.appearance.themeId);
    }

    if (authUser) {
      setSavingSettings(true);

      try {
        await apiFetch('/api/settings', {
          method: 'PUT',
          body: JSON.stringify({ settings: next }),
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to save settings');
      } finally {
        setSavingSettings(false);
      }
    }
  };

  const handleSignOut = async (
    reason = 'Signed out and workspace locked'
  ) => {
    activeSyncUidRef.current = null;
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    setInMemorySessionToken(null);

    await logOutFirebase().catch(() => undefined);

    setAuthUser(null);
    setPreviewBypass(false);
    setLeads(INITIAL_LEADS);
    setSocialPosts(INITIAL_SOCIAL_POSTS);
    setChatMessages([]);

    showToast(reason);
  };

  // Auto-lock inactivity timer
  useEffect(() => {
    const minutes = settings.privacySecurity.autoLockMinutes;

    if (!authUser || !minutes || minutes <= 0) return;

    let timerId = window.setTimeout(() => {
      handleSignOut(`Workspace locked after ${minutes} min of inactivity`);
    }, minutes * 60 * 1000);

    const resetTimer = () => {
      window.clearTimeout(timerId);

      timerId = window.setTimeout(() => {
        handleSignOut(`Workspace locked after ${minutes} min of inactivity`);
      }, minutes * 60 * 1000);
    };

    const events = ['mousedown', 'keydown', 'touchstart', 'scroll'] as const;

    events.forEach((evt) =>
      window.addEventListener(evt, resetTimer, { passive: true })
    );

    return () => {
      window.clearTimeout(timerId);
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, [authUser, settings.privacySecurity.autoLockMinutes]);

  const handleAddWorkspace = (name: string, category: string) => {
    const newWs: WorkspaceItem = {
      id: `ws-${Date.now()}`,
      name,
      category,
      activeCampaigns: 1,
      qualifiedLeads: 120,
      iconKey: 'briefcase',
    };

    setWorkspaces((prev) => [...prev, newWs]);
    setActiveWorkspaceId(newWs.id);
    showToast(`Switched to workspace "${name}"`);
  };

  // Six-factor lead scoring through FastAPI, then save through Express
  const handleAddLead = async (lead: Omit<LeadRecord, 'id'>) => {
    if (authUser) {
      try {
        // Step 1: Get calculated score from FastAPI via Express
        const scoreResult = await apiFetch<{
          score: number;
          category: string;
        }>('/api/ai/score-lead', {
          method: 'POST',
          body: JSON.stringify({
            budget: lead.dealValue,
            interest: lead.intentSignal,
            enquiry_count: 1,
            engagement_points: lead.engagementPts ?? 0,
            fit_points: lead.fitPts ?? 0,
            recency_points: lead.recencyPts ?? 0,
          }),
        });

        if (
          typeof scoreResult.score !== 'number' ||
          !Number.isFinite(scoreResult.score)
        ) {
          throw new Error('AI scoring service returned an invalid score.');
        }

        // Step 2: Save lead with calculated score
        const leadToSave: Omit<LeadRecord, 'id'> = {
          ...lead,
          aiScore: scoreResult.score,
        };

        const res = await apiFetch<{ lead: LeadRecord }>('/api/leads', {
          method: 'POST',
          body: JSON.stringify(leadToSave),
        });

        setLeads((prev) => [
          res.lead,
          ...prev.filter((item) => item.id !== res.lead.id),
        ]);

        showToast(
          `Saved ${lead.name} · Score ${scoreResult.score}/100 · ${scoreResult.category}`
        );

        return;
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Failed to score or save lead'
        );
        return;
      }
    }

    // Preview mode: local-only lead, no server scoring
    const newLead: LeadRecord = {
      ...lead,
      id: `LD-${1048 + leads.length}`,
    };

    setLeads((prev) => [newLead, ...prev]);
    showToast(`Added ${lead.name} (${lead.company}) in preview mode`);
  };

  const handleUpdateLeadStage = async (
    id: string,
    stage: LeadRecord['stage']
  ) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, stage } : l)));

    if (authUser) {
      try {
        await apiFetch(`/api/leads/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ stage }),
        });
      } catch {
        // Ignore error
      }
    }
  };

  const handleToggleLeadAutoFollowUp = async (id: string) => {
    const target = leads.find((l) => l.id === id);
    const nextVal = !(target?.autoFollowUpEnabled ?? true);

    setLeads((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, autoFollowUpEnabled: nextVal } : l
      )
    );

    if (authUser) {
      try {
        await apiFetch(`/api/leads/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ autoFollowUpEnabled: nextVal }),
        });
      } catch {
        // Ignore error
      }
    }
  };

  const handleToggleSequence = (id: string) => {
    setSequences((prev) =>
      prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s))
    );
  };

  const handleAddSocialPost = async (post: Omit<SocialPost, 'id'>) => {
    if (authUser) {
      try {
        const res = await apiFetch<{ post: SocialPost }>('/api/posts', {
          method: 'POST',
          body: JSON.stringify(post),
        });

        setSocialPosts((prev) => [res.post, ...prev]);
        showToast(`Scheduled "${post.title}" to private database`);
        return;
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to schedule post');
        return;
      }
    }

    const created: SocialPost = {
      ...post,
      id: `sp-${Date.now()}`,
    };

    setSocialPosts((prev) => [created, ...prev]);

    showToast(
      `Scheduled "${post.title}" for ${post.scheduledDay} at ${post.scheduledTime}`
    );
  };

  const handleTogglePostStatus = async (id: string) => {
    const target = socialPosts.find((p) => p.id === id);
    if (!target) return;

    const nextStatus: SocialPost['status'] =
      target.status === 'Draft'
        ? 'Scheduled'
        : target.status === 'Scheduled'
        ? 'Published'
        : 'Draft';

    setSocialPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: nextStatus } : p))
    );

    if (authUser) {
      try {
        await apiFetch(`/api/posts/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: nextStatus }),
        });
      } catch {
        // Ignore error
      }
    }
  };

  const handleExportReport = () => {
    const maskEmails = settings.privacySecurity.maskPiiInExports;
    const includeSummary =
      settings.advancedSettings.includeWorkspaceSummaryInExports;
    const workspaceName =
      settings.general.workspaceTitle || activeWorkspace.name;

    const headers = [
      'Lead ID',
      'Name',
      'Company',
      'Email',
      'Region',
      'Channel',
      'Stage',
      'Deal Value',
      'AI Score',
    ];

    const rows = leads.map((l) => [
      l.id,
      l.name,
      l.company,
      maskEmails ? '***@redacted' : l.email,
      l.region,
      l.channel,
      l.stage,
      l.dealValue,
      l.aiScore,
    ]);

    const summaryPrefix = includeSummary
      ? [
          `# Workspace Summary,${workspaceName}`,
          `# Date Format,${settings.general.dateFormat}`,
          `# Total Leads,${leads.length}`,
          `# Average AI Score,${avgAiScore}`,
          `# Scheduled Social Posts,${scheduledPostsCount}`,
          '',
        ]
      : [];

    const csv = [
      ...summaryPrefix,
      headers.join(','),
      ...rows.map((r) => r.join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.setAttribute(
      'download',
      `growthpilot-${workspaceName.toLowerCase().replace(/\s+/g, '-')}-report.csv`
    );

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(
      maskEmails
        ? 'Exported CSV with masked email PII'
        : 'Exported GrowthPilot analytics CSV'
    );
  };

  const matchingLeadsFromSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    if (!q) return [];

    return leads.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.channel.toLowerCase().includes(q)
    );
  }, [leads, searchQuery]);

  // Sign-in is disabled: always open the local workspace preview.

  return (
    <div
      className="min-h-screen w-full p-2 sm:p-4 lg:p-5 transition-colors duration-200 flex justify-center"
      style={{
        backgroundColor: 'var(--gp-outer-bg)',
        color: 'var(--gp-text-primary)',
      }}
    >
      <div className="w-full max-w-[1480px] flex items-stretch gap-3">
        <Sidebar
          activeView={activeView}
          onSelectView={(v) => {
            setActiveView(v);
            setMobileNavOpen(false);
          }}
          workspaces={workspaces}
          activeWorkspaceId={activeWorkspaceId}
          onSelectWorkspace={(id) => {
            setActiveWorkspaceId(id);
            const ws = workspaces.find((w) => w.id === id);
            if (ws) showToast(`Workspace switched to ${ws.name}`);
          }}
          onAddWorkspace={handleAddWorkspace}
          sidebarExpanded={sidebarExpanded}
          onToggleSidebar={() => setSidebarExpanded((prev) => !prev)}
          onOpenUpgrade={() => setUpgradeOpen(true)}
          unreadReportsCount={unreadReportsCount}
        />

        <main
          className={`flex-1 min-w-0 rounded-[24px] border shadow-2xl transition-colors duration-200 flex flex-col ${
            settings.appearance.density === 'Compact'
              ? 'p-3 sm:p-4'
              : 'p-4 sm:p-6'
          }`}
          style={{
            backgroundColor: 'var(--gp-ground)',
            borderColor: 'var(--gp-border)',
          }}
        >
          <TopBar
            activeView={activeView}
            onSelectView={setActiveView}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            datePreset={datePreset}
            onDatePresetChange={setDatePreset}
            themeId={themeId}
            onThemeChange={(id) => {
              handleThemeChange(id);
              showToast(`Theme changed to ${APP_THEMES[id].name}`);
            }}
            onExportReport={handleExportReport}
            unreadReportsCount={unreadReportsCount}
            activeWorkspaceName={
              settings.general.workspaceTitle || activeWorkspace.name
            }
            onToggleMobileNav={() => setMobileNavOpen(true)}
            authUser={authUser}
            onOpenAuth={() => setAuthModalOpen(true)}
            onSignOut={() => handleSignOut()}
            onToggleAiDrawer={() => setAiDrawerOpen((prev) => !prev)}
            dateFormat={settings.general.dateFormat}
            webhookAlertsEnabled={settings.advancedSettings.webhookAlertsEnabled}
          />

          {searchQuery.trim() && activeView !== 'leads' && (
            <div
              className="mb-4 p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-2 text-[12.5px]"
              style={{
                backgroundColor: 'var(--gp-surface)',
                borderColor: 'var(--gp-accent)',
              }}
            >
              <div>
                Search matches for{' '}
                <strong style={{ color: 'var(--gp-accent-bright)' }}>
                  "{searchQuery}"
                </strong>
                :{' '}
                <span className="tabular-nums font-semibold">
                  {matchingLeadsFromSearch.length} lead(s)
                </span>

                {matchingLeadsFromSearch.slice(0, 2).map((m) => (
                  <span key={m.id} className="ml-2 opacity-80">
                    · {m.name} ({m.company})
                  </span>
                ))}
              </div>

              <button
                onClick={() => setActiveView('leads')}
                className="font-semibold underline cursor-pointer"
                style={{ color: 'var(--gp-accent-bright)' }}
              >
                Inspect in Lead Management →
              </button>
            </div>
          )}

          <div className="flex-1">
            {activeView === 'dashboard' && (
              <DashboardView
                datePreset={datePreset}
                onNavigate={setActiveView}
                onExportReport={handleExportReport}
                leadsCount={leads.length}
                avgAiScore={avgAiScore}
                activeSequencesCount={activeSequencesCount}
                scheduledPostsCount={scheduledPostsCount}
                compactNumbers={settings.general.compactNumbers}
                defaultRegion={settings.general.defaultRegion}
              />
            )}

            {activeView === 'leads' && (
              <LeadManagementView
                leads={leads}
                searchQuery={searchQuery}
                onAddLead={handleAddLead}
                onUpdateStage={handleUpdateLeadStage}
                onToggleAutoFollowUp={handleToggleLeadAutoFollowUp}
                defaultRegion={settings.general.defaultRegion}
                maskEmails={settings.privacySecurity.maskPiiInExports}
              />
            )}

            {activeView === 'scoring' && (
              <LeadScoringView
                leads={leads}
                autoSyncScoring={settings.aiBehavior.leadScoringAutoSync}
              />
            )}

            {activeView === 'followups' && (
              <FollowUpAssistantView
                sequences={sequences}
                onToggleSequence={handleToggleSequence}
              />
            )}

            {activeView === 'assistant' && (
              <AiAssistantPanel
                open={true}
                embedded={true}
                authUser={authUser}
                settings={settings}
                activeWorkspaceName={
                  settings.general.workspaceTitle || activeWorkspace.name
                }
                messages={chatMessages}
                onMessagesChange={setChatMessages}
                onOpenAuth={() => showToast('Guest mode is active. Your data stays on this device.')}
              />
            )}

            {activeView === 'content' && (
              <AiContentAssistantView
                onScheduleToPlanner={handleAddSocialPost}
              />
            )}

            {activeView === 'campaigns' && (
              <AiCampaignGeneratorView
                experimentalForecasts={
                  settings.advancedSettings.experimentalCampaignForecasts
                }
              />
            )}

            {activeView === 'planner' && (
              <SocialPlannerView
                posts={socialPosts}
                onAddPost={handleAddSocialPost}
                onToggleStatus={handleTogglePostStatus}
              />
            )}

            {activeView === 'reports' && (
              <ReportsView
                onExportReport={handleExportReport}
                onMarkReportsRead={() => {
                  setUnreadReportsCount(0);
                  showToast('All reports marked as read');
                }}
                unreadReportsCount={unreadReportsCount}
              />
            )}

            {activeView === 'settings' && (
              <GrowthPilotSettingsView
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                onThemeChange={(id) => {
                  handleThemeChange(id);
                  showToast(`Theme switched to ${APP_THEMES[id].name}`);
                }}
                authUser={authUser}
                onOpenAuth={() => showToast('Guest mode is active. Your data stays on this device.')}
                onSignOut={() => handleSignOut()}
                onClearChatHistory={async () => {
                  if (authUser) {
                    await apiFetch('/api/chat', { method: 'DELETE' });
                  }

                  setChatMessages([]);
                  showToast('Chat history cleared');
                }}
                onOpenAiAssistant={() => setActiveView('assistant')}
                chatMessagesCount={chatMessages.length}
                saving={savingSettings}
                sidebarExpanded={sidebarExpanded}
                onToggleSidebar={() => setSidebarExpanded((prev) => !prev)}
              />
            )}

            {activeView === 'help' && <HelpView />}
          </div>
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileNavOpen(false)}
          />

          <div
            className="relative z-10 w-72 h-full p-5 border-r flex flex-col justify-between overflow-y-auto"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border)',
            }}
          >
            <div>
              <div className="flex items-center justify-between mb-6">
                <span
                  className="font-display text-[18px] font-bold"
                  style={{ color: 'var(--gp-text-primary)' }}
                >
                  GrowthPilot
                </span>

                <button
                  onClick={() => setMobileNavOpen(false)}
                  className="p-1.5 rounded-lg"
                  style={{ color: 'var(--gp-text-muted)' }}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex flex-col gap-1">
                {(
                  [
                    ['dashboard', 'Dashboard'],
                    ['leads', 'Lead Management'],
                    ['scoring', 'AI Lead Scoring'],
                    ['followups', 'Follow-up AI'],
                    ['assistant', 'AI Chat Assistant'],
                    ['content', 'AI Content Assistant'],
                    ['campaigns', 'AI Campaign Generator'],
                    ['planner', 'Social Content Planner'],
                    ['reports', 'Reports'],
                    ['settings', 'GrowthPilot AI Settings'],
                    ['help', 'Help & Playbooks'],
                  ] as [NavView, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => {
                      setActiveView(id);
                      setMobileNavOpen(false);
                    }}
                    className="text-left px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium"
                    style={{
                      backgroundColor:
                        activeView === id ? 'var(--gp-accent)' : 'transparent',
                      color:
                        activeView === id
                          ? '#FFFFFF'
                          : 'var(--gp-text-secondary)',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating AI Assistant Launcher Button */}
      {activeView !== 'assistant' && !aiDrawerOpen && (
        <button
          onClick={() => setAiDrawerOpen(true)}
          title="Open GrowthPilot AI Assistant"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-3 rounded-2xl text-[13px] font-semibold text-white shadow-2xl border transition-transform duration-150 hover:scale-105 cursor-pointer"
          style={{
            backgroundColor: 'var(--gp-accent)',
            borderColor: 'var(--gp-accent-bright)',
          }}
        >
          <Bot size={17} />
          <span>AI Assistant</span>
        </button>
      )}

      {activeView !== 'assistant' && (
        <AiAssistantPanel
          open={aiDrawerOpen}
          onClose={() => setAiDrawerOpen(false)}
          authUser={authUser}
          settings={settings}
          activeWorkspaceName={
            settings.general.workspaceTitle || activeWorkspace.name
          }
          messages={chatMessages}
          onMessagesChange={setChatMessages}
          onOpenAuth={() => showToast('Guest mode is active. Your data stays on this device.')}
        />
      )}


      {authModalOpen && (
        <AuthScreen
          isModal
          onAuthenticated={loadAuthenticatedWorkspace}
          onContinuePreview={() => setAuthModalOpen(false)}
          onCloseModal={() => setAuthModalOpen(false)}
        />
      )}

      <UpgradeModal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />

      {toastMessage && (
        <div
          className="fixed bottom-5 left-5 z-50 px-4 py-2.5 rounded-xl border shadow-xl text-[12.5px] font-medium"
          style={{
            backgroundColor: 'var(--gp-surface)',
            borderColor: 'var(--gp-accent-bright)',
            color: 'var(--gp-text-primary)',
          }}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
