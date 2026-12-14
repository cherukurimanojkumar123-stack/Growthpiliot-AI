import React, { useState } from 'react';
import {
  LayoutGrid,
  Users,
  Target,
  Send,
  Sparkles,
  CalendarDays,
  FileText,
  ChevronDown,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Plus,
  Briefcase,
  PenTool,
  Landmark,
  HelpCircle,
  SlidersHorizontal,
  Crown,
} from 'lucide-react';
import { NavView, WorkspaceItem } from '../data/growthPilotData';

interface SidebarProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  workspaces: WorkspaceItem[];
  activeWorkspaceId: string;
  onSelectWorkspace: (id: string) => void;
  onAddWorkspace: (name: string, category: string) => void;
  sidebarExpanded: boolean;
  onToggleSidebar: () => void;
  onOpenUpgrade: () => void;
  unreadReportsCount: number;
}

const GrowthPilotMark: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M5.5 14.5L13.5 6.5H20.5L12.5 14.5H5.5Z"
      fill="var(--gp-accent-bright)"
    />
    <path
      d="M8.5 21.5L16.5 13.5H22.5L14.5 21.5H8.5Z"
      fill="var(--gp-accent)"
    />
    <path
      d="M17.5 6.5H21.5V10.5"
      stroke="var(--gp-accent-glow)"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  workspaces,
  activeWorkspaceId,
  onSelectWorkspace,
  onAddWorkspace,
  sidebarExpanded,
  onToggleSidebar,
  onOpenUpgrade,
  unreadReportsCount,
}) => {
  const [aiSubOpen, setAiSubOpen] = useState(true);
  const [expandedWs, setExpandedWs] = useState<string | null>('ws-saas');
  const [addingWs, setAddingWs] = useState(false);
  const [newWsName, setNewWsName] = useState('');

  const railNavItems: {
    id: NavView;
    label: string;
    icon: React.ReactNode;
    tag?: string;
    count?: number;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutGrid size={17} /> },
    { id: 'leads', label: 'Lead Management', icon: <Users size={17} /> },
    { id: 'scoring', label: 'AI Lead Scoring', icon: <Target size={17} /> },
    { id: 'followups', label: 'Follow-up AI', icon: <Send size={17} />, tag: 'AUTO' },
    { id: 'assistant', label: 'AI Assistants', icon: <Sparkles size={17} /> },
    { id: 'planner', label: 'Content Planner', icon: <CalendarDays size={17} /> },
    { id: 'reports', label: 'Reports', icon: <FileText size={17} />, count: unreadReportsCount },
  ];

  const getWorkspaceIcon = (key: WorkspaceItem['iconKey']) => {
    switch (key) {
      case 'briefcase':
        return <Briefcase size={16} />;
      case 'pen':
        return <PenTool size={16} />;
      case 'bank':
        return <Landmark size={16} />;
    }
  };

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWsName.trim()) return;
    onAddWorkspace(newWsName.trim(), 'Custom Growth');
    setNewWsName('');
    setAddingWs(false);
  };

  if (!sidebarExpanded) {
    return (
      <aside
        aria-label="Minimized navigation"
        className="hidden lg:flex flex-col items-center justify-between w-[68px] rounded-[24px] py-4 px-2.5 border shrink-0 transition-all duration-200 select-none"
        style={{
          backgroundColor: 'var(--gp-surface-alt)',
          borderColor: 'var(--gp-border)',
        }}
      >
        <div className="flex flex-col items-center w-full gap-3">
          <button
            onClick={() => onSelectView('dashboard')}
            title="GrowthPilot Dashboard"
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform duration-150 hover:scale-105 cursor-pointer"
          >
            <GrowthPilotMark size={24} />
          </button>

          <button
            onClick={onToggleSidebar}
            title="Expand side menu"
            aria-label="Expand side menu"
            className="w-10 h-8 rounded-xl border flex items-center justify-center transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--gp-surface)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-secondary)',
            }}
          >
            <ChevronsRight size={15} />
          </button>

          <nav className="flex flex-col items-center gap-1.5 w-full">
            {railNavItems.map((item) => {
              const isActive =
                activeView === item.id ||
                (item.id === 'assistant' &&
                  (activeView === 'content' || activeView === 'campaigns'));
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectView(item.id)}
                  title={item.label}
                  className="relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-150 cursor-pointer"
                  style={{
                    backgroundColor: isActive ? 'var(--gp-accent)' : 'transparent',
                    color: isActive ? '#FFFFFF' : 'var(--gp-text-secondary)',
                  }}
                >
                  {item.icon}
                  {item.count !== undefined && item.count > 0 && (
                    <span
                      className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full text-[9px] font-semibold flex items-center justify-center tabular-nums"
                      style={{
                        backgroundColor: 'var(--gp-accent-bright)',
                        color: 'var(--gp-ground)',
                      }}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div
            className="w-7 h-px my-0.5"
            style={{ backgroundColor: 'var(--gp-border)' }}
          />

          <div className="flex flex-col items-center gap-1.5 w-full">
            {workspaces.slice(0, 3).map((ws) => {
              const active = ws.id === activeWorkspaceId;
              return (
                <button
                  key={ws.id}
                  onClick={() => onSelectWorkspace(ws.id)}
                  title={`Workspace: ${ws.name}`}
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--gp-accent-soft)' : 'transparent',
                    color: active ? 'var(--gp-accent-bright)' : 'var(--gp-text-secondary)',
                  }}
                >
                  {getWorkspaceIcon(ws.iconKey)}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="flex flex-col items-center gap-2 pt-3 border-t w-full"
          style={{ borderColor: 'var(--gp-border)' }}
        >
          <button
            onClick={() => onSelectView('help')}
            title="Help & Guides"
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer"
            style={{
              backgroundColor: activeView === 'help' ? 'var(--gp-accent-soft)' : 'transparent',
              color: activeView === 'help' ? 'var(--gp-accent-bright)' : 'var(--gp-text-secondary)',
            }}
          >
            <HelpCircle size={17} />
          </button>
          <button
            onClick={() => onSelectView('settings')}
            title="Settings & Theme"
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer"
            style={{
              backgroundColor: activeView === 'settings' ? 'var(--gp-accent-soft)' : 'transparent',
              color: activeView === 'settings' ? 'var(--gp-accent-bright)' : 'var(--gp-text-secondary)',
            }}
          >
            <SlidersHorizontal size={17} />
          </button>
          <button
            onClick={onOpenUpgrade}
            title="Upgrade Pro"
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform duration-150 hover:scale-105 cursor-pointer mt-1"
            style={{
              background: 'var(--gp-promo-bg)',
              color: '#FFFFFF',
              border: '1px solid var(--gp-border-strong)',
            }}
          >
            <Crown size={16} />
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Main navigation"
      className="hidden lg:flex flex-col justify-between w-[244px] rounded-[24px] py-5 px-4 border shrink-0 transition-all duration-200 select-none"
      style={{
        backgroundColor: 'var(--gp-surface-alt)',
        borderColor: 'var(--gp-border)',
      }}
    >
      <div className="flex flex-col gap-5 overflow-y-auto pr-0.5">
        {/* Brand Header + Single Minimize Control */}
        <div className="flex items-center justify-between px-1.5">
          <button
            onClick={() => onSelectView('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <GrowthPilotMark size={24} />
            <span
              className="font-display text-[17px] font-bold tracking-tight whitespace-nowrap"
              style={{ color: 'var(--gp-text-primary)' }}
            >
              GrowthPilot
            </span>
          </button>
          <button
            onClick={onToggleSidebar}
            title="Minimize side menu"
            aria-label="Minimize side menu"
            className="p-1.5 rounded-lg border hover:opacity-85 cursor-pointer"
            style={{
              backgroundColor: 'var(--gp-surface)',
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-muted)',
            }}
          >
            <ChevronsLeft size={14} />
          </button>
        </div>

        {/* MAIN MENU */}
        <div>
          <div className="flex items-center justify-between px-2 mb-2">
            <span
              className="text-[10.5px] font-semibold tracking-[0.08em]"
              style={{ color: 'var(--gp-text-muted)' }}
            >
              MAIN MENU
            </span>
          </div>

          <nav className="flex flex-col gap-1">
            <SidebarNavButton
              active={activeView === 'dashboard'}
              onClick={() => onSelectView('dashboard')}
              icon={<LayoutGrid size={17} />}
              label="Dashboard"
            />

            <SidebarNavButton
              active={activeView === 'leads'}
              onClick={() => onSelectView('leads')}
              icon={<Users size={17} />}
              label="Lead Management"
            />

            <SidebarNavButton
              active={activeView === 'scoring'}
              onClick={() => onSelectView('scoring')}
              icon={<Target size={17} />}
              label="AI Lead Scoring"
            />

            <SidebarNavButton
              active={activeView === 'followups'}
              onClick={() => onSelectView('followups')}
              icon={<Send size={17} />}
              label="Follow-up AI"
              tag="AUTO"
            />

            <div>
              <button
                onClick={() => setAiSubOpen(!aiSubOpen)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors cursor-pointer"
                style={{
                  background:
                    activeView === 'content' ||
                    activeView === 'campaigns' ||
                    activeView === 'assistant'
                      ? 'var(--gp-accent-active-row)'
                      : 'transparent',
                  color:
                    activeView === 'content' ||
                    activeView === 'campaigns' ||
                    activeView === 'assistant'
                      ? 'var(--gp-text-primary)'
                      : 'var(--gp-text-secondary)',
                }}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap">
                  <Sparkles size={17} />
                  <span>AI Assistants</span>
                </span>
                {aiSubOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>

              {aiSubOpen && (
                <div
                  className="ml-6 mt-1 pl-3 border-l flex flex-col gap-1"
                  style={{ borderColor: 'var(--gp-border)' }}
                >
                  <button
                    onClick={() => onSelectView('assistant')}
                    className="text-left px-2.5 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                    style={{
                      color:
                        activeView === 'assistant'
                          ? 'var(--gp-accent-bright)'
                          : 'var(--gp-text-secondary)',
                      backgroundColor:
                        activeView === 'assistant'
                          ? 'var(--gp-accent-soft)'
                          : 'transparent',
                    }}
                  >
                    AI Chat Assistant
                  </button>
                  <button
                    onClick={() => onSelectView('content')}
                    className="text-left px-2.5 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                    style={{
                      color:
                        activeView === 'content'
                          ? 'var(--gp-accent-bright)'
                          : 'var(--gp-text-secondary)',
                      backgroundColor:
                        activeView === 'content'
                          ? 'var(--gp-accent-soft)'
                          : 'transparent',
                    }}
                  >
                    Content Marketing
                  </button>
                  <button
                    onClick={() => onSelectView('campaigns')}
                    className="text-left px-2.5 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                    style={{
                      color:
                        activeView === 'campaigns'
                          ? 'var(--gp-accent-bright)'
                          : 'var(--gp-text-secondary)',
                      backgroundColor:
                        activeView === 'campaigns'
                          ? 'var(--gp-accent-soft)'
                          : 'transparent',
                    }}
                  >
                    Campaign Generator
                  </button>
                </div>
              )}
            </div>

            <SidebarNavButton
              active={activeView === 'planner'}
              onClick={() => onSelectView('planner')}
              icon={<CalendarDays size={17} />}
              label="Content Planner"
            />

            <SidebarNavButton
              active={activeView === 'reports'}
              onClick={() => onSelectView('reports')}
              icon={<FileText size={17} />}
              label="Reports"
              count={unreadReportsCount}
            />
          </nav>
        </div>

        {/* WORKSPACES */}
        <div>
          <div className="flex items-center justify-between px-2 mb-2">
            <span
              className="text-[10.5px] font-semibold tracking-[0.08em]"
              style={{ color: 'var(--gp-text-muted)' }}
            >
              WORKSPACES
            </span>
            <button
              onClick={() => setAddingWs(!addingWs)}
              title="Create workspace"
              className="p-1 rounded hover:opacity-80 cursor-pointer"
              style={{ color: 'var(--gp-text-muted)' }}
            >
              <Plus size={14} />
            </button>
          </div>

          {addingWs && (
            <form onSubmit={handleCreateWorkspace} className="mb-2 px-1 flex gap-1.5">
              <input
                type="text"
                value={newWsName}
                onChange={(e) => setNewWsName(e.target.value)}
                placeholder="Workspace name..."
                className="w-full px-2.5 py-1.5 rounded-lg text-xs border outline-none"
                style={{
                  backgroundColor: 'var(--gp-ground)',
                  borderColor: 'var(--gp-border-strong)',
                  color: 'var(--gp-text-primary)',
                }}
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-white shrink-0 cursor-pointer"
                style={{ backgroundColor: 'var(--gp-accent)' }}
              >
                Add
              </button>
            </form>
          )}

          <div className="flex flex-col gap-0.5">
            {workspaces.map((ws) => {
              const isCurrent = ws.id === activeWorkspaceId;
              const isOpen = expandedWs === ws.id;
              return (
                <div key={ws.id}>
                  <button
                    onClick={() => {
                      onSelectWorkspace(ws.id);
                      setExpandedWs(isOpen ? null : ws.id);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: isCurrent ? 'var(--gp-accent-soft)' : 'transparent',
                      color: isCurrent ? 'var(--gp-text-primary)' : 'var(--gp-text-secondary)',
                    }}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      {getWorkspaceIcon(ws.iconKey)}
                      <span className="truncate">{ws.name}</span>
                    </span>
                    <ChevronDown
                      size={13}
                      className={`transition-transform duration-150 shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div
                      className="ml-7 px-2 py-1 text-[11px] flex items-center justify-between"
                      style={{ color: 'var(--gp-text-muted)' }}
                    >
                      <span>{ws.category}</span>
                      <span className="tabular-nums font-medium" style={{ color: 'var(--gp-accent-bright)' }}>
                        {ws.activeCampaigns} live
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Help & Settings */}
        <div className="flex flex-col gap-0.5 pt-2 border-t" style={{ borderColor: 'var(--gp-border)' }}>
          <SidebarNavButton
            active={activeView === 'help'}
            onClick={() => onSelectView('help')}
            icon={<HelpCircle size={16} />}
            label="Help"
          />
          <SidebarNavButton
            active={activeView === 'settings'}
            onClick={() => onSelectView('settings')}
            icon={<SlidersHorizontal size={16} />}
            label="Settings & Theme"
          />
        </div>
      </div>

      {/* Bottom Promo Card */}
      <div
        className="mt-4 rounded-2xl p-4 text-center border"
        style={{
          background: 'var(--gp-promo-bg)',
          borderColor: 'var(--gp-border-strong)',
        }}
      >
        <p className="text-[11px] tracking-wide uppercase leading-relaxed text-white/80 mb-3">
          Elevate your growth with{' '}
          <span className="font-bold text-white block">AI Marketing Pilots ✨</span>
        </p>
        <button
          onClick={onOpenUpgrade}
          className="w-full py-2 px-3 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-transform duration-150 hover:scale-[1.02] cursor-pointer shadow-sm"
          style={{
            backgroundColor: 'var(--gp-promo-btn-bg)',
            color: 'var(--gp-promo-btn-text)',
          }}
        >
          <span>Upgrade Pro</span>
          <Crown size={14} />
        </button>
      </div>
    </aside>
  );
};

interface SidebarNavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  tag?: string;
  count?: number;
}

const SidebarNavButton: React.FC<SidebarNavButtonProps> = ({
  active,
  onClick,
  icon,
  label,
  tag,
  count,
}) => (
  <button
    onClick={onClick}
    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all duration-150 cursor-pointer"
    style={{
      background: active ? 'var(--gp-accent-active-row)' : 'transparent',
      color: active ? 'var(--gp-text-primary)' : 'var(--gp-text-secondary)',
      border: active ? '1px solid var(--gp-border-strong)' : '1px solid transparent',
    }}
  >
    <span className="flex items-center gap-2.5 truncate">
      <span style={{ color: active ? 'var(--gp-accent-bright)' : 'inherit' }}>{icon}</span>
      <span className="truncate">{label}</span>
    </span>
    {tag && (
      <span
        className="text-[9.5px] font-bold tracking-wider px-1.5 py-0.5 rounded shrink-0"
        style={{
          backgroundColor: 'var(--gp-surface-elevated)',
          color: 'var(--gp-text-secondary)',
          border: '1px solid var(--gp-border)',
        }}
      >
        {tag}
      </span>
    )}
    {count !== undefined && count > 0 && (
      <span
        className="w-5 h-5 rounded-full text-[11px] font-semibold flex items-center justify-center tabular-nums shrink-0 text-white"
        style={{ backgroundColor: 'var(--gp-accent)' }}
      >
        {count}
      </span>
    )}
  </button>
);
