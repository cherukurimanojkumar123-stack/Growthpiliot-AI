import React, { useEffect, useRef, useState } from 'react';
import {
  Search,
  Sun,
  Moon,
  Bell,
  Calendar,
  ChevronDown,
  Download,
  Palette,
  Check,
  Menu,
  Bot,
  LogIn,
  LogOut,
} from 'lucide-react';
import {
  DATE_RANGES,
  DateRangePreset,
  NOTIFICATIONS,
  NavView,
} from '../data/growthPilotData';
import { APP_THEMES, ThemeId } from '../theme/themes';
import { AuthUser } from '../lib/apiClient';

interface TopBarProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  datePreset: DateRangePreset;
  onDatePresetChange: (preset: DateRangePreset) => void;
  themeId: ThemeId;
  onThemeChange: (id: ThemeId) => void;
  onExportReport: () => void;
  unreadReportsCount: number;
  activeWorkspaceName: string;
  onToggleMobileNav: () => void;
  authUser: AuthUser | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onToggleAiDrawer: () => void;
  dateFormat?: 'DD MMM YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
  webhookAlertsEnabled?: boolean;
}

const DATE_PRESET_ISO: Record<DateRangePreset, [string, string]> = {
  '30d': ['2024-08-12', '2024-09-12'],
  '7d': ['2024-09-05', '2024-09-12'],
  '90d': ['2024-06-14', '2024-09-12'],
  ytd: ['2024-01-01', '2024-09-12'],
};

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatIsoDate(iso: string, fmt: 'DD MMM YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD'): string {
  const [y, m, d] = iso.split('-');
  if (fmt === 'YYYY-MM-DD') return `${y}-${m}-${d}`;
  if (fmt === 'MM/DD/YYYY') return `${m}/${d}/${y}`;
  const monthLabel = MONTHS_SHORT[Number(m) - 1] || m;
  return `${d} ${monthLabel} ${y}`;
}

const VIEW_TITLES: Record<NavView, string> = {
  dashboard: 'Dashboard',
  leads: 'Intelligent Lead Management',
  scoring: 'AI Lead Scoring Engine',
  followups: 'Automated Follow-up Assistant',
  content: 'AI Content Marketing Assistant',
  campaigns: 'AI Marketing Campaign Generator',
  assistant: 'GrowthPilot AI Assistant',
  planner: 'Social Media Content Planner',
  reports: 'Business Analytics & Reports',
  help: 'GrowthPilot Help & Playbooks',
  settings: 'GrowthPilot AI Settings',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onSelectView,
  searchQuery,
  onSearchChange,
  datePreset,
  onDatePresetChange,
  themeId,
  onThemeChange,
  onExportReport,
  unreadReportsCount,
  activeWorkspaceName,
  onToggleMobileNav,
  authUser,
  onOpenAuth,
  onSignOut,
  onToggleAiDrawer,
  dateFormat = 'DD MMM YYYY',
  webhookAlertsEnabled = true,
}) => {
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [dateMenuOpen, setDateMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const themeRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const currentTheme = APP_THEMES[themeId];
  const isDark = currentTheme.mode === 'dark';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (themeRef.current && !themeRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
      if (dateRef.current && !dateRef.current.contains(e.target as Node)) {
        setDateMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleQuickDarkLight = (targetMode: 'light' | 'dark') => {
    if (targetMode === 'light') {
      onThemeChange(themeId === 'midnight-indigo' ? 'atelier-sand' : 'botanical-light');
    } else {
      onThemeChange(themeId === 'atelier-sand' ? 'midnight-indigo' : 'mist-moss');
    }
  };

  const unreadNotifCount = notifications.filter((n) => n.unread).length;

  return (
    <header className="flex flex-col gap-3 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onToggleMobileNav}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 rounded-xl border cursor-pointer"
            style={{
              backgroundColor: 'var(--gp-surface)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-primary)',
            }}
          >
            <Menu size={18} />
          </button>
          <div className="min-w-0">
            <h1
              className="font-display text-[22px] sm:text-[26px] font-bold tracking-tight truncate"
              style={{ color: 'var(--gp-text-primary)' }}
            >
              {VIEW_TITLES[activeView]}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
          {/* Search Input */}
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-full border w-[180px] sm:w-[240px] transition-colors"
            style={{
              backgroundColor: 'var(--gp-surface)',
              borderColor: 'var(--gp-border)',
            }}
          >
            <Search size={15} style={{ color: 'var(--gp-text-muted)' }} className="shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Start searching here..."
              className="bg-transparent text-[13px] outline-none w-full min-w-0"
              style={{ color: 'var(--gp-text-primary)' }}
            />
            <span
              className="text-[10.5px] font-medium px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap"
              style={{
                backgroundColor: 'var(--gp-surface-elevated)',
                color: 'var(--gp-text-secondary)',
                border: '1px solid var(--gp-border)',
              }}
            >
              ⌘ F
            </span>
          </div>

          {/* Ask AI Assistant Quick Trigger */}
          <button
            onClick={onToggleAiDrawer}
            title="Ask GrowthPilot Gemini AI Assistant"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold text-white cursor-pointer whitespace-nowrap transition-transform duration-150 hover:scale-[1.02]"
            style={{ backgroundColor: 'var(--gp-accent)' }}
          >
            <Bot size={14} />
            <span className="hidden sm:inline">Ask AI</span>
          </button>

          {/* Sun / Moon Quick Pill Toggle */}
          <div
            className="flex items-center p-1 rounded-full border"
            style={{
              backgroundColor: 'var(--gp-surface)',
              borderColor: 'var(--gp-border)',
            }}
          >
            <button
              onClick={() => handleQuickDarkLight('light')}
              title="Switch to Light Theme"
              className="w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer"
              style={{
                backgroundColor: !isDark ? 'var(--gp-accent)' : 'transparent',
                color: !isDark ? '#FFFFFF' : 'var(--gp-text-muted)',
              }}
            >
              <Sun size={14} />
            </button>
            <button
              onClick={() => handleQuickDarkLight('dark')}
              title="Switch to Dark Theme"
              className="w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer"
              style={{
                backgroundColor: isDark ? 'var(--gp-accent)' : 'transparent',
                color: isDark ? '#FFFFFF' : 'var(--gp-text-muted)',
              }}
            >
              <Moon size={14} />
            </button>
          </div>

          {/* Runtime Theme Palette Switcher */}
          <div className="relative" ref={themeRef}>
            <button
              onClick={() => setThemeMenuOpen(!themeMenuOpen)}
              title="Change runtime theme palette"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--gp-surface)',
                borderColor: themeMenuOpen ? 'var(--gp-accent-bright)' : 'var(--gp-border)',
                color: 'var(--gp-text-primary)',
              }}
            >
              <Palette size={14} style={{ color: 'var(--gp-accent-bright)' }} />
              <ChevronDown size={13} style={{ color: 'var(--gp-text-muted)' }} />
            </button>

            {themeMenuOpen && (
              <div
                className="absolute right-0 mt-2 w-72 rounded-2xl border p-2 shadow-2xl z-50"
                style={{
                  backgroundColor: 'var(--gp-surface)',
                  borderColor: 'var(--gp-border-strong)',
                }}
              >
                <div className="px-2.5 py-1.5 mb-1 flex items-center justify-between">
                  <span
                    className="text-[11px] font-semibold tracking-wider uppercase"
                    style={{ color: 'var(--gp-text-muted)' }}
                  >
                    Runtime Theme Palette
                  </span>
                  <span
                    className="text-[10px] font-medium"
                    style={{ color: 'var(--gp-accent-bright)' }}
                  >
                    Live
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  {Object.values(APP_THEMES).map((theme) => {
                    const selected = theme.id === themeId;
                    return (
                      <button
                        key={theme.id}
                        onClick={() => {
                          onThemeChange(theme.id);
                          setThemeMenuOpen(false);
                        }}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-colors cursor-pointer"
                        style={{
                          backgroundColor: selected
                            ? 'var(--gp-accent-soft)'
                            : 'transparent',
                          border: selected
                            ? '1px solid var(--gp-accent)'
                            : '1px solid transparent',
                        }}
                      >
                        <div className="min-w-0">
                          <div
                            className="text-[13px] font-semibold flex items-center gap-1.5"
                            style={{ color: 'var(--gp-text-primary)' }}
                          >
                            <span>{theme.name}</span>
                            {selected && (
                              <Check size={13} style={{ color: 'var(--gp-accent-bright)' }} />
                            )}
                          </div>
                          <div
                            className="text-[11px]"
                            style={{ color: 'var(--gp-text-muted)' }}
                          >
                            {theme.subtitle}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0 ml-2">
                          {theme.swatches.map((hex) => (
                            <span
                              key={hex}
                              className="w-3.5 h-3.5 rounded-full border"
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
              </div>
            )}
          </div>

          {/* Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              title="Notifications"
              className="relative w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--gp-surface)',
                borderColor: 'var(--gp-border)',
                color: 'var(--gp-text-secondary)',
              }}
            >
              <Bell size={16} />
              {webhookAlertsEnabled && unreadNotifCount > 0 && (
                <span
                  className="absolute top-1.5 right-2 w-2 h-2 rounded-full"
                  style={{ backgroundColor: 'var(--gp-accent-bright)' }}
                />
              )}
            </button>

            {notifOpen && (
              <div
                className="absolute right-0 mt-2 w-80 rounded-2xl border p-3 shadow-2xl z-50"
                style={{
                  backgroundColor: 'var(--gp-surface)',
                  borderColor: 'var(--gp-border-strong)',
                }}
              >
                <div className="flex items-center justify-between mb-2 pb-2 border-b" style={{ borderColor: 'var(--gp-border)' }}>
                  <span className="text-[13px] font-semibold" style={{ color: 'var(--gp-text-primary)' }}>
                    Growth Alerts
                  </span>
                  {webhookAlertsEnabled && (
                    <button
                      onClick={() =>
                        setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
                      }
                      className="text-[11px] font-medium cursor-pointer"
                      style={{ color: 'var(--gp-accent-bright)' }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                {!webhookAlertsEnabled ? (
                  <div
                    className="p-3 rounded-xl text-[12px] text-center"
                    style={{
                      backgroundColor: 'var(--gp-surface-alt)',
                      color: 'var(--gp-text-muted)',
                    }}
                  >
                    Real-time webhook alerts are paused in Advanced Settings.
                  </div>
                ) : (
                <div className="flex flex-col gap-2">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => {
                        setNotifOpen(false);
                        onSelectView(n.id === 'n-2' ? 'reports' : 'leads');
                      }}
                      className="text-left p-2.5 rounded-xl transition-colors cursor-pointer"
                      style={{
                        backgroundColor: n.unread ? 'var(--gp-accent-soft)' : 'var(--gp-surface-alt)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12.5px] font-semibold" style={{ color: 'var(--gp-text-primary)' }}>
                          {n.title}
                        </span>
                        <span className="text-[10.5px] shrink-0" style={{ color: 'var(--gp-text-muted)' }}>
                          {n.time}
                        </span>
                      </div>
                      <p className="text-[11.5px] mt-0.5" style={{ color: 'var(--gp-text-secondary)' }}>
                        {n.detail}
                      </p>
                    </button>
                  ))}
                </div>
                )}
              </div>
            )}
          </div>

          {/* User Profile / Sign In & Sign Out Dropdown */}
          {authUser ? (
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2.5 pl-1.5 pr-2 py-1 rounded-full transition-colors cursor-pointer"
                style={{ color: 'var(--gp-text-primary)' }}
              >
                <div className="hidden sm:block text-right leading-tight">
                  <div className="text-[13px] font-semibold">{authUser.displayName}</div>
                  <div className="text-[11px]" style={{ color: 'var(--gp-text-muted)' }}>
                    {authUser.email}
                  </div>
                </div>
                <img
                  src="/src/assets/images/growthpilot_user_avatar_1797160822661.jpg"
                  alt={`${authUser.displayName} profile avatar`}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border"
                  style={{ borderColor: 'var(--gp-accent-bright)' }}
                />
              </button>

              {profileOpen && (
                <div
                  className="absolute right-0 mt-2 w-56 rounded-2xl border p-2 shadow-2xl z-50"
                  style={{
                    backgroundColor: 'var(--gp-surface)',
                    borderColor: 'var(--gp-border-strong)',
                  }}
                >
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      onSelectView('settings');
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-[12.5px] font-medium cursor-pointer"
                    style={{ color: 'var(--gp-text-primary)' }}
                  >
                    GrowthPilot AI Settings
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      onSignOut();
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-[12.5px] font-medium flex items-center gap-2 cursor-pointer"
                    style={{ color: '#FCA5A5' }}
                  >
                    <LogOut size={13} />
                    <span>Sign Out & Lock</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-[12.5px] font-semibold cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--gp-surface)',
                borderColor: 'var(--gp-accent-bright)',
                color: 'var(--gp-text-primary)',
              }}
            >
              <LogIn size={14} style={{ color: 'var(--gp-accent-bright)' }} />
              <span>Sign In / Up</span>
            </button>
          )}
        </div>
      </div>

      {/* Row 2: Subline + Date Range + Download */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-[13px] flex items-center gap-2 flex-wrap" style={{ color: 'var(--gp-text-secondary)' }}>
          <span>
            You have{' '}
            <button
              onClick={() => onSelectView('reports')}
              className="font-semibold underline underline-offset-4 cursor-pointer"
              style={{ color: 'var(--gp-accent-bright)' }}
            >
              {unreadReportsCount} new Reports
            </button>
          </span>
          <span style={{ color: 'var(--gp-text-muted)' }}>·</span>
          <span style={{ color: 'var(--gp-text-muted)' }}>
            Workspace: <strong style={{ color: 'var(--gp-text-primary)' }}>{activeWorkspaceName}</strong>
          </span>
          {authUser && (
            <>
              <span style={{ color: 'var(--gp-text-muted)' }}>·</span>
              <span className="text-[12px]" style={{ color: 'var(--gp-accent-bright)' }}>
                Private Cloud Sync Active
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative" ref={dateRef}>
            <button
              onClick={() => setDateMenuOpen(!dateMenuOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--gp-surface)',
                borderColor: 'var(--gp-border)',
                color: 'var(--gp-text-secondary)',
              }}
            >
              <Calendar size={13} style={{ color: 'var(--gp-accent-bright)' }} />
              <span className="tabular-nums hidden sm:inline">
                {formatIsoDate(DATE_PRESET_ISO[datePreset][0], dateFormat)} –{' '}
                {formatIsoDate(DATE_PRESET_ISO[datePreset][1], dateFormat)}
              </span>
              <span className="hidden sm:inline opacity-40">|</span>
              <span style={{ color: 'var(--gp-text-primary)' }}>
                {DATE_RANGES[datePreset].label}
              </span>
              <ChevronDown size={13} />
            </button>

            {dateMenuOpen && (
              <div
                className="absolute right-0 mt-1.5 w-48 rounded-xl border p-1.5 shadow-xl z-40"
                style={{
                  backgroundColor: 'var(--gp-surface)',
                  borderColor: 'var(--gp-border-strong)',
                }}
              >
                {(Object.keys(DATE_RANGES) as DateRangePreset[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => {
                      onDatePresetChange(key);
                      setDateMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-[12.5px] font-medium flex items-center justify-between cursor-pointer"
                    style={{
                      backgroundColor:
                        datePreset === key ? 'var(--gp-accent-soft)' : 'transparent',
                      color:
                        datePreset === key
                          ? 'var(--gp-accent-bright)'
                          : 'var(--gp-text-primary)',
                    }}
                  >
                    <span>{DATE_RANGES[key].label}</span>
                    {datePreset === key && <Check size={13} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={onExportReport}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: 'var(--gp-surface)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-primary)',
            }}
          >
            <span>Download</span>
            <Download size={13} />
          </button>
        </div>
      </div>
    </header>
  );
};
