export type NavView =
  | 'dashboard'
  | 'leads'
  | 'scoring'
  | 'followups'
  | 'content'
  | 'campaigns'
  | 'assistant'
  | 'planner'
  | 'reports'
  | 'help'
  | 'settings';

export type DateRangePreset = '7d' | '30d' | '90d' | 'ytd';

export interface WorkspaceItem {
  id: string;
  name: string;
  category: string;
  activeCampaigns: number;
  qualifiedLeads: number;
  iconKey: 'briefcase' | 'pen' | 'bank';
}

export interface LeadRecord {
  id: string;
  name: string;
  role: string;
  company: string;
  email: string;
  region: 'USA' | 'Canada' | 'Europe' | 'Japan';
  channel: 'LinkedIn' | 'Organic Search' | 'Email Outreach' | 'Paid Social';
  stage: 'New' | 'Contacted' | 'Qualified' | 'Proposal';
  dealValue: number;
  aiScore: number;
  intentSignal: string;
  engagementPts: number;
  fitPts: number;
  recencyPts: number;
  nextFollowUp: string;
  autoFollowUpEnabled: boolean;
}

export interface FollowUpSequence {
  id: string;
  name: string;
  targetSegment: string;
  channel: 'Email + LinkedIn' | 'Email Only' | 'LinkedIn DM';
  stepsCount: number;
  enrolledLeads: number;
  replyRate: number;
  conversionRate: number;
  active: boolean;
  steps: {
    day: string;
    subject: string;
    preview: string;
    openRate: string;
  }[];
}

export interface SocialPost {
  id: string;
  platform: 'LinkedIn' | 'X' | 'Instagram' | 'YouTube';
  title: string;
  caption: string;
  scheduledDay: 'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
  scheduledTime: '9am' | '11am' | '2pm' | '4pm' | '5pm';
  status: 'Published' | 'Scheduled' | 'Draft';
  predictedReach: string;
  campaign: string;
}

export interface MonthlyComparisonPoint {
  month: string;
  organic: number;
  aiAssisted: number;
  aiRevenueLabel: string;
  baselineLabel: string;
  deltaPct: string;
}

export interface CostEfficiencyMetric {
  id: string;
  label: string;
  pct: number;
  colorVar: string;
  savedAmount: string;
  iconKey: 'labor' | 'marketing' | 'logistics' | 'ads';
}

export interface GeographyMetric {
  region: string;
  flag: string;
  growth: string;
  progress: number;
  leadsCount: number;
  topChannel: string;
}

export interface HeatmapSlot {
  day: 'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
  time: '9am' | '11am' | '2pm' | '4pm' | '5pm';
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  highlight?: boolean;
  postsScheduled: number;
  followUpsSent: number;
}

export const DATE_RANGES: Record<
  DateRangePreset,
  { label: string; rangeText: string; multiplier: number }
> = {
  '7d': { label: 'Last 7 days', rangeText: '06 Sep 2026 - 12 Sep 2026', multiplier: 0.28 },
  '30d': { label: 'Last 30 days', rangeText: '12 Aug 2026 - 12 Sep 2026', multiplier: 1 },
  '90d': { label: 'Last 90 days', rangeText: '15 Jun 2026 - 12 Sep 2026', multiplier: 2.65 },
  ytd: { label: 'Year to date', rangeText: '01 Jan 2026 - 12 Sep 2026', multiplier: 6.4 },
};

export const INITIAL_WORKSPACES: WorkspaceItem[] = [
  {
    id: 'ws-saas',
    name: 'SaaS Growth',
    category: 'B2B Demand Gen',
    activeCampaigns: 8,
    qualifiedLeads: 1420,
    iconKey: 'briefcase',
  },
  {
    id: 'ws-design',
    name: 'Brand Studio',
    category: 'Content & Social',
    activeCampaigns: 5,
    qualifiedLeads: 980,
    iconKey: 'pen',
  },
  {
    id: 'ws-sense',
    name: 'FinTech ABM',
    category: 'Enterprise Outbound',
    activeCampaigns: 6,
    qualifiedLeads: 2854,
    iconKey: 'bank',
  },
];

export const MONTHLY_OVERVIEW_DATA: MonthlyComparisonPoint[] = [
  { month: 'Jan', organic: 19600, aiAssisted: 16200, aiRevenueLabel: '$16,200.4', baselineLabel: '$9,840.2', deltaPct: '+24.1%' },
  { month: 'Feb', organic: 15800, aiAssisted: 22900, aiRevenueLabel: '$22,910.0', baselineLabel: '$8,120.5', deltaPct: '+31.4%' },
  { month: 'Apr', organic: 12400, aiAssisted: 20400, aiRevenueLabel: '$20,412.8', baselineLabel: '$7,410.0', deltaPct: '+28.6%' },
  { month: 'May', organic: 17100, aiAssisted: 25600, aiRevenueLabel: '$25,640.5', baselineLabel: '$9,300.1', deltaPct: '+38.2%' },
  { month: 'Jun', organic: 13200, aiAssisted: 23700, aiRevenueLabel: '$23,715.2', baselineLabel: '$7,980.4', deltaPct: '+34.0%' },
  { month: 'Jul', organic: 18300, aiAssisted: 22100, aiRevenueLabel: '$22,140.6', baselineLabel: '$8,650.0', deltaPct: '+29.7%' },
  { month: 'Aug', organic: 11600, aiAssisted: 21300, aiRevenueLabel: '$21,304.9', baselineLabel: '$6,920.8', deltaPct: '+32.1%' },
  { month: 'Sep', organic: 15500, aiAssisted: 23500, aiRevenueLabel: '$18,542.2', baselineLabel: '$6,322.3', deltaPct: '+32.8%' },
  { month: 'Oct', organic: 18800, aiAssisted: 21100, aiRevenueLabel: '$21,120.0', baselineLabel: '$8,140.6', deltaPct: '+27.4%' },
  { month: 'Nov', organic: 10900, aiAssisted: 22400, aiRevenueLabel: '$22,405.3', baselineLabel: '$6,410.2', deltaPct: '+35.9%' },
  { month: 'Dec', organic: 13600, aiAssisted: 18400, aiRevenueLabel: '$18,410.7', baselineLabel: '$7,100.5', deltaPct: '+26.2%' },
];

export const COST_EFFICIENCY_METRICS: CostEfficiencyMetric[] = [
  { id: 'ce-1', label: 'Lead Ops', pct: 23, colorVar: 'var(--gp-chart-ring-4)', savedAmount: '$4,210', iconKey: 'labor' },
  { id: 'ce-2', label: 'Content AI', pct: 55, colorVar: 'var(--gp-chart-ring-3)', savedAmount: '$6,180', iconKey: 'marketing' },
  { id: 'ce-3', label: 'Follow-ups', pct: 73, colorVar: 'var(--gp-chart-ring-2)', savedAmount: '$7,490', iconKey: 'logistics' },
  { id: 'ce-4', label: 'Ad Spend', pct: 82, colorVar: 'var(--gp-chart-ring-1)', savedAmount: '$5,243', iconKey: 'ads' },
];

export const GEOGRAPHY_METRICS: GeographyMetric[] = [
  { region: 'USA', flag: '🇺🇸', growth: '+ 54.5%', progress: 64, leadsCount: 2410, topChannel: 'LinkedIn ABM' },
  { region: 'Canada', flag: '🇨🇦', growth: '+ 64.2%', progress: 72, leadsCount: 1120, topChannel: 'Organic Content' },
  { region: 'Europe', flag: '🇪🇺', growth: '+ 72.2%', progress: 78, leadsCount: 1890, topChannel: 'Email Sequences' },
  { region: 'Japan', flag: '🇯🇵', growth: '+ 83.6%', progress: 86, leadsCount: 834, topChannel: 'Partner Campaigns' },
];

export const HEATMAP_DAYS: ('Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat')[] = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
];

export const HEATMAP_TIMES: ('9am' | '11am' | '2pm' | '4pm' | '5pm')[] = [
  '9am',
  '11am',
  '2pm',
  '4pm',
  '5pm',
];

export const INITIAL_HEATMAP: HeatmapSlot[] = [
  // 9am
  { day: 'Sun', time: '9am', count: 172, level: 3, highlight: true, postsScheduled: 4, followUpsSent: 168 },
  { day: 'Mon', time: '9am', count: 84, level: 2, postsScheduled: 3, followUpsSent: 81 },
  { day: 'Tue', time: '9am', count: 7, level: 1, postsScheduled: 1, followUpsSent: 6 },
  { day: 'Wed', time: '9am', count: 903, level: 4, highlight: true, postsScheduled: 8, followUpsSent: 895 },
  { day: 'Thu', time: '9am', count: 34, level: 1, postsScheduled: 2, followUpsSent: 32 },
  { day: 'Fri', time: '9am', count: 154, level: 3, highlight: true, postsScheduled: 5, followUpsSent: 149 },
  { day: 'Sat', time: '9am', count: 4, level: 0, postsScheduled: 1, followUpsSent: 3 },
  // 11am
  { day: 'Sun', time: '11am', count: 37, level: 2, postsScheduled: 2, followUpsSent: 35 },
  { day: 'Mon', time: '11am', count: 3, level: 0, postsScheduled: 0, followUpsSent: 3 },
  { day: 'Tue', time: '11am', count: 233, level: 3, highlight: true, postsScheduled: 6, followUpsSent: 227 },
  { day: 'Wed', time: '11am', count: 33, level: 2, postsScheduled: 2, followUpsSent: 31 },
  { day: 'Thu', time: '11am', count: 46, level: 2, postsScheduled: 3, followUpsSent: 43 },
  { day: 'Fri', time: '11am', count: 42, level: 2, postsScheduled: 2, followUpsSent: 40 },
  { day: 'Sat', time: '11am', count: 9, level: 1, postsScheduled: 1, followUpsSent: 8 },
  // 2pm
  { day: 'Sun', time: '2pm', count: 2, level: 0, postsScheduled: 1, followUpsSent: 1 },
  { day: 'Mon', time: '2pm', count: 3, level: 2, postsScheduled: 1, followUpsSent: 2 },
  { day: 'Tue', time: '2pm', count: 45, level: 3, postsScheduled: 3, followUpsSent: 42 },
  { day: 'Wed', time: '2pm', count: 15, level: 1, postsScheduled: 2, followUpsSent: 13 },
  { day: 'Thu', time: '2pm', count: 129, level: 4, highlight: true, postsScheduled: 5, followUpsSent: 124 },
  { day: 'Fri', time: '2pm', count: 6, level: 1, postsScheduled: 1, followUpsSent: 5 },
  { day: 'Sat', time: '2pm', count: 10, level: 1, postsScheduled: 1, followUpsSent: 9 },
  // 4pm
  { day: 'Sun', time: '4pm', count: 7, level: 2, postsScheduled: 1, followUpsSent: 6 },
  { day: 'Mon', time: '4pm', count: 94, level: 3, highlight: true, postsScheduled: 4, followUpsSent: 90 },
  { day: 'Tue', time: '4pm', count: 2, level: 0, postsScheduled: 0, followUpsSent: 2 },
  { day: 'Wed', time: '4pm', count: 3, level: 1, postsScheduled: 1, followUpsSent: 2 },
  { day: 'Thu', time: '4pm', count: 65, level: 2, postsScheduled: 3, followUpsSent: 62 },
  { day: 'Fri', time: '4pm', count: 32, level: 2, postsScheduled: 2, followUpsSent: 30 },
  { day: 'Sat', time: '4pm', count: 7, level: 1, postsScheduled: 1, followUpsSent: 6 },
  // 5pm
  { day: 'Sun', time: '5pm', count: 34, level: 2, postsScheduled: 2, followUpsSent: 32 },
  { day: 'Mon', time: '5pm', count: 12, level: 1, postsScheduled: 1, followUpsSent: 11 },
  { day: 'Tue', time: '5pm', count: 1, level: 0, postsScheduled: 0, followUpsSent: 1 },
  { day: 'Wed', time: '5pm', count: 212, level: 4, highlight: true, postsScheduled: 6, followUpsSent: 206 },
  { day: 'Thu', time: '5pm', count: 3, level: 1, postsScheduled: 1, followUpsSent: 2 },
  { day: 'Fri', time: '5pm', count: 2, level: 0, postsScheduled: 0, followUpsSent: 2 },
  { day: 'Sat', time: '5pm', count: 1, level: 0, postsScheduled: 0, followUpsSent: 1 },
];

export const INITIAL_LEADS: LeadRecord[] = [
  {
    id: 'LD-1042',
    name: 'Elena Rostova',
    role: 'VP of Revenue',
    company: 'Northstar Cloud',
    email: 'elena@northstar.io',
    region: 'USA',
    channel: 'LinkedIn',
    stage: 'Qualified',
    dealValue: 48500,
    aiScore: 94,
    intentSignal: 'Visited pricing page 4x & downloaded ROI benchmark',
    engagementPts: 38,
    fitPts: 32,
    recencyPts: 24,
    nextFollowUp: 'Today, 2:00 PM',
    autoFollowUpEnabled: true,
  },
  {
    id: 'LD-1043',
    name: 'Kenji Takahashi',
    role: 'Head of Growth',
    company: 'Kuroda Labs',
    email: 'kenji@kurodalabs.jp',
    region: 'Japan',
    channel: 'Organic Search',
    stage: 'Proposal',
    dealValue: 72000,
    aiScore: 91,
    intentSignal: 'Requested custom API throughput benchmark',
    engagementPts: 35,
    fitPts: 33,
    recencyPts: 23,
    nextFollowUp: 'Tomorrow, 9:00 AM',
    autoFollowUpEnabled: true,
  },
  {
    id: 'LD-1044',
    name: 'Claire Dubois',
    role: 'CMO',
    company: 'Veridian Commerce',
    email: 'c.dubois@veridian.eu',
    region: 'Europe',
    channel: 'Email Outreach',
    stage: 'Qualified',
    dealValue: 36000,
    aiScore: 86,
    intentSignal: 'Opened follow-up #2 twice & forwarded to team',
    engagementPts: 32,
    fitPts: 31,
    recencyPts: 23,
    nextFollowUp: 'Thu, 11:00 AM',
    autoFollowUpEnabled: true,
  },
  {
    id: 'LD-1045',
    name: 'Marcus Vance',
    role: 'Director of Demand',
    company: 'MapleLeaf Logistics',
    email: 'mvance@mapleleaf.ca',
    region: 'Canada',
    channel: 'Paid Social',
    stage: 'Contacted',
    dealValue: 29400,
    aiScore: 78,
    intentSignal: 'Completed LinkedIn lead gen form + webinar signup',
    engagementPts: 28,
    fitPts: 29,
    recencyPts: 21,
    nextFollowUp: 'Fri, 9:00 AM',
    autoFollowUpEnabled: true,
  },
  {
    id: 'LD-1046',
    name: 'Hannah Lindqvist',
    role: 'Growth Operations Lead',
    company: 'Nordic Pay',
    email: 'hannah@nordicpay.se',
    region: 'Europe',
    channel: 'LinkedIn',
    stage: 'New',
    dealValue: 41200,
    aiScore: 72,
    intentSignal: 'Engaged with 3 LinkedIn carousels this week',
    engagementPts: 26,
    fitPts: 28,
    recencyPts: 18,
    nextFollowUp: 'Mon, 10:30 AM',
    autoFollowUpEnabled: false,
  },
  {
    id: 'LD-1047',
    name: 'Devon Brooks',
    role: 'Founder',
    company: 'Cartograph AI',
    email: 'devon@cartograph.ai',
    region: 'USA',
    channel: 'Organic Search',
    stage: 'Qualified',
    dealValue: 54000,
    aiScore: 88,
    intentSignal: 'Started free sandbox & invited 2 teammates',
    engagementPts: 34,
    fitPts: 30,
    recencyPts: 24,
    nextFollowUp: 'Today, 4:00 PM',
    autoFollowUpEnabled: true,
  },
];

export const INITIAL_SEQUENCES: FollowUpSequence[] = [
  {
    id: 'seq-1',
    name: 'High-Intent Pricing Recovery',
    targetSegment: 'AI Score ≥ 80 · Visited Pricing',
    channel: 'Email + LinkedIn',
    stepsCount: 4,
    enrolledLeads: 312,
    replyRate: 41.8,
    conversionRate: 18.4,
    active: true,
    steps: [
      {
        day: 'Day 1 · 15m after intent',
        subject: 'Quick ROI breakdown for {{company}}',
        preview: 'Hi {{first_name}}, noticed your team explored our enterprise tier. Attached is a 2-minute benchmark tailored to {{company}}.',
        openRate: '76%',
      },
      {
        day: 'Day 3 · Morning',
        subject: 'How similar teams cut CAC by 34%',
        preview: 'Sharing a concise case study showing how automated lead scoring + follow-ups lifted qualified meetings in 30 days.',
        openRate: '64%',
      },
      {
        day: 'Day 6 · LinkedIn Touch',
        subject: 'Connection + 45s personalized loom',
        preview: 'Sent a brief walkthrough of the GrowthPilot campaign generator mapped to your Q4 funnel.',
        openRate: '82%',
      },
    ],
  },
  {
    id: 'seq-2',
    name: 'Webinar & Content Nurture',
    targetSegment: 'AI Score 60–79 · Content Download',
    channel: 'Email Only',
    stepsCount: 3,
    enrolledLeads: 840,
    replyRate: 28.4,
    conversionRate: 11.2,
    active: true,
    steps: [
      {
        day: 'Day 1 · Immediate',
        subject: 'Your Q4 Marketing Automation Playbook',
        preview: 'Here is your full guide plus our social media cadence template ready to duplicate.',
        openRate: '71%',
      },
      {
        day: 'Day 4 · Afternoon',
        subject: '3 triggers your team can automate today',
        preview: 'Most teams start with automated lead scoring before expanding into multi-channel follow-ups.',
        openRate: '58%',
      },
    ],
  },
  {
    id: 'seq-3',
    name: 'Dormant Pipeline Reactivation',
    targetSegment: 'Stalled > 21 days · Closed-Lost',
    channel: 'LinkedIn DM',
    stepsCount: 2,
    enrolledLeads: 195,
    replyRate: 22.1,
    conversionRate: 8.9,
    active: false,
    steps: [
      {
        day: 'Day 1 · Tuesday 9am',
        subject: 'New AI Campaign Generator release',
        preview: 'Hey {{first_name}}, since we last spoke we shipped automated campaign attribution and scoring weights.',
        openRate: '61%',
      },
    ],
  },
];

export const INITIAL_SOCIAL_POSTS: SocialPost[] = [
  {
    id: 'sp-1',
    platform: 'LinkedIn',
    title: 'How AI Lead Scoring Cuts Wasted SDR Time by 42%',
    caption: 'Most teams treat every form fill equally. By weighting intent signals + firmographic fit in real time, GrowthPilot surfaces buyers ready to talk today.',
    scheduledDay: 'Wed',
    scheduledTime: '9am',
    status: 'Scheduled',
    predictedReach: '14.2k impressions',
    campaign: 'Q3 Pipeline Surge',
  },
  {
    id: 'sp-2',
    platform: 'X',
    title: 'Thread: 5 Automated Follow-up Hooks That Double Replies',
    caption: '1/ Stop sending "just bumping this to the top of your inbox." Reference the exact asset your prospect read instead.',
    scheduledDay: 'Thu',
    scheduledTime: '2pm',
    status: 'Scheduled',
    predictedReach: '8.9k impressions',
    campaign: 'Outbound Playbook',
  },
  {
    id: 'sp-3',
    platform: 'Instagram',
    title: 'Carousel: Botanical Slate UI & Campaign Benchmarks',
    caption: 'Swipe through our Q3 B2B CAC benchmarks across North America, Europe, and Japan.',
    scheduledDay: 'Fri',
    scheduledTime: '9am',
    status: 'Published',
    predictedReach: '6.4k reach',
    campaign: 'Brand Benchmarks',
  },
  {
    id: 'sp-4',
    platform: 'YouTube',
    title: '90-Second Demo: Building a Multi-Channel Campaign',
    caption: 'Watch how GrowthPilot takes a single product brief and drafts LinkedIn, email, and paid social variations in seconds.',
    scheduledDay: 'Mon',
    scheduledTime: '4pm',
    status: 'Draft',
    predictedReach: '11.5k views',
    campaign: 'Product Launch',
  },
];

export const NOTIFICATIONS = [
  {
    id: 'n-1',
    title: 'Elena Rostova reached AI Score 94',
    detail: 'Pricing page visited 4x · Auto follow-up queued',
    time: '4m ago',
    unread: true,
  },
  {
    id: 'n-2',
    title: '2 new AI Campaign Reports ready',
    detail: 'September attribution & CAC reduction summary',
    time: '28m ago',
    unread: true,
  },
  {
    id: 'n-3',
    title: 'Wednesday 9am Social Slot peaked',
    detail: '903 combined engagements & replies recorded',
    time: '2h ago',
    unread: false,
  },
];
