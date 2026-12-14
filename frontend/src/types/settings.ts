export interface GrowthPilotSettings {
  general: {
    workspaceTitle: string;
    defaultRegion: 'USA' | 'Canada' | 'Europe' | 'Japan';
    dateFormat: 'DD MMM YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
    compactNumbers: boolean;
    autoSaveWorkspaces: boolean;
  };
  aiBehavior: {
    modelTier: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite';
    responseStyle: 'Balanced' | 'Concise' | 'Detailed Executive';
    thinkingDepth: 'LOW' | 'MEDIUM' | 'HIGH';
    leadScoringAutoSync: boolean;
    groundingWithWorkspaceData: boolean;
    customSystemPrompt: string;
  };
  appearance: {
    themeId: 'mist-moss' | 'botanical-light' | 'midnight-indigo' | 'atelier-sand';
    density: 'Comfortable' | 'Compact';
    showMiniRail: boolean;
    animationsEnabled: boolean;
  };
  chatPreferences: {
    assistantMode: 'Business Growth Pilot' | 'Standalone Q&A';
    showSuggestedPrompts: boolean;
    citeLiveMetrics: boolean;
    enterToSend: boolean;
    showConfidenceSummary: boolean;
  };
  voiceAudio: {
    voiceInputEnabled: boolean;
    voiceOutputEnabled: boolean;
    voicePersona: 'Calm Strategist' | 'Executive Brief' | 'Warm Coach';
    speechRate: number;
  };
  memoryHistory: {
    rememberBusinessContext: boolean;
    saveChatHistory: boolean;
    contextWindowMessages: number;
    retentionDays: 30 | 90 | 365;
  };
  privacySecurity: {
    privateWorkspaceMode: boolean;
    maskPiiInExports: boolean;
    requireSignInOnLaunch: boolean;
    autoLockMinutes: 0 | 15 | 30 | 60;
  };
  advancedSettings: {
    apiTimeoutSeconds: number;
    webhookAlertsEnabled: boolean;
    experimentalCampaignForecasts: boolean;
    includeWorkspaceSummaryInExports: boolean;
  };
}

export const DEFAULT_GROWTHPILOT_SETTINGS: GrowthPilotSettings = {
  general: {
    workspaceTitle: 'SaaS Growth',
    defaultRegion: 'USA',
    dateFormat: 'DD MMM YYYY',
    compactNumbers: false,
    autoSaveWorkspaces: true,
  },
  aiBehavior: {
    modelTier: 'gemini-4-hydrogen',
    responseStyle: 'Balanced',
    thinkingDepth: 'LOW',
    leadScoringAutoSync: true,
    groundingWithWorkspaceData: true,
    customSystemPrompt:
      'Focus on actionable B2B pipeline growth, CAC reduction, lead scoring clarity, and high-converting marketing automation.',
  },
  appearance: {
    themeId: 'mist-moss',
    density: 'Comfortable',
    showMiniRail: true,
    animationsEnabled: true,
  },
  chatPreferences: {
    assistantMode: 'Business Growth Pilot',
    showSuggestedPrompts: true,
    citeLiveMetrics: true,
    enterToSend: true,
    showConfidenceSummary: true,
  },
  voiceAudio: {
    voiceInputEnabled: true,
    voiceOutputEnabled: false,
    voicePersona: 'Calm Strategist',
    speechRate: 1.0,
  },
  memoryHistory: {
    rememberBusinessContext: true,
    saveChatHistory: true,
    contextWindowMessages: 12,
    retentionDays: 90,
  },
  privacySecurity: {
    privateWorkspaceMode: true,
    maskPiiInExports: false,
    requireSignInOnLaunch: true,
    autoLockMinutes: 30,
  },
  advancedSettings: {
    apiTimeoutSeconds: 30,
    webhookAlertsEnabled: true,
    experimentalCampaignForecasts: true,
    includeWorkspaceSummaryInExports: true,
  },
};
