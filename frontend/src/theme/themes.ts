export type ThemeId = 'mist-moss' | 'botanical-light' | 'midnight-indigo' | 'atelier-sand';

export interface AppTheme {
  id: ThemeId;
  name: string;
  subtitle: string;
  mode: 'dark' | 'light';
  swatches: [string, string, string, string];
  vars: Record<string, string>;
}

export const APP_THEMES: Record<ThemeId, AppTheme> = {
  'mist-moss': {
    id: 'mist-moss',
    name: 'Mist Slate & Moss',
    subtitle: 'Botanical dark studio',
    mode: 'dark',
    swatches: ['#121619', '#1D2623', '#3F6B58', '#6FB899'],
    vars: {
      '--gp-outer-bg': '#0c1012',
      '--gp-ground': '#121619',
      '--gp-surface': '#1D2623',
      '--gp-surface-alt': '#161D1B',
      '--gp-surface-elevated': '#232E2A',
      '--gp-surface-hover': '#293732',
      '--gp-border': '#2B3833',
      '--gp-border-strong': '#3A4B44',

      '--gp-accent': '#3F6B58',
      '--gp-accent-hover': '#4C7F69',
      '--gp-accent-bright': '#6FB899',
      '--gp-accent-glow': '#94D8BA',
      '--gp-accent-soft': 'rgba(63, 107, 88, 0.24)',
      '--gp-accent-active-row': 'linear-gradient(90deg, rgba(63, 107, 88, 0.48) 0%, rgba(63, 107, 88, 0.14) 100%)',

      '--gp-text-primary': '#EEF3F0',
      '--gp-text-secondary': '#98A9A2',
      '--gp-text-muted': '#6C7D76',

      '--gp-positive-bg': '#79CFA5',
      '--gp-positive-text': '#0D1D16',
      '--gp-warning-bg': 'rgba(217, 159, 68, 0.18)',
      '--gp-warning-text': '#EAB864',

      '--gp-chart-bar-a': '#95B9A9',
      '--gp-chart-bar-b': '#3F6B58',
      '--gp-chart-ring-1': '#96D9BB',
      '--gp-chart-ring-2': '#68AE8F',
      '--gp-chart-ring-3': '#467A63',
      '--gp-chart-ring-4': '#315345',

      '--gp-heat-0': '#19211E',
      '--gp-heat-1': '#23332D',
      '--gp-heat-2': '#2E4A3F',
      '--gp-heat-3': '#3F6B58',
      '--gp-heat-4': '#65AA8C',

      '--gp-tooltip-bg': '#FFFFFF',
      '--gp-tooltip-text': '#121619',
      '--gp-promo-bg': 'radial-gradient(120% 120% at 50% 0%, #3F6B58 0%, #1D2623 72%, #161D1B 100%)',
      '--gp-promo-btn-bg': '#FFFFFF',
      '--gp-promo-btn-text': '#121619',
    },
  },
  'botanical-light': {
    id: 'botanical-light',
    name: 'Botanical Daylight',
    subtitle: 'Crisp mist & pine ink',
    mode: 'light',
    swatches: ['#F3F6F4', '#FFFFFF', '#3F6B58', '#1D2623'],
    vars: {
      '--gp-outer-bg': '#E3EAE6',
      '--gp-ground': '#F4F7F5',
      '--gp-surface': '#FFFFFF',
      '--gp-surface-alt': '#EDF2EF',
      '--gp-surface-elevated': '#FFFFFF',
      '--gp-surface-hover': '#E7EFEA',
      '--gp-border': '#DCE5DF',
      '--gp-border-strong': '#C5D3CB',

      '--gp-accent': '#3F6B58',
      '--gp-accent-hover': '#335848',
      '--gp-accent-bright': '#2E5947',
      '--gp-accent-glow': '#3F6B58',
      '--gp-accent-soft': 'rgba(63, 107, 88, 0.12)',
      '--gp-accent-active-row': 'linear-gradient(90deg, rgba(63, 107, 88, 0.18) 0%, rgba(63, 107, 88, 0.05) 100%)',

      '--gp-text-primary': '#121619',
      '--gp-text-secondary': '#4D5E57',
      '--gp-text-muted': '#74857E',

      '--gp-positive-bg': '#D6F0E3',
      '--gp-positive-text': '#174A34',
      '--gp-warning-bg': '#FEF3C7',
      '--gp-warning-text': '#92400E',

      '--gp-chart-bar-a': '#9EC0B0',
      '--gp-chart-bar-b': '#3F6B58',
      '--gp-chart-ring-1': '#3F6B58',
      '--gp-chart-ring-2': '#5C8D77',
      '--gp-chart-ring-3': '#85B39D',
      '--gp-chart-ring-4': '#B4D3C4',

      '--gp-heat-0': '#ECF2EE',
      '--gp-heat-1': '#D1E3D9',
      '--gp-heat-2': '#9EC2B0',
      '--gp-heat-3': '#5E927B',
      '--gp-heat-4': '#3F6B58',

      '--gp-tooltip-bg': '#121619',
      '--gp-tooltip-text': '#F4F7F5',
      '--gp-promo-bg': 'radial-gradient(120% 120% at 50% 0%, #3F6B58 0%, #1D2623 90%)',
      '--gp-promo-btn-bg': '#FFFFFF',
      '--gp-promo-btn-text': '#121619',
    },
  },
  'midnight-indigo': {
    id: 'midnight-indigo',
    name: 'Midnight Indigo',
    subtitle: 'Deep violet executive',
    mode: 'dark',
    swatches: ['#101221', '#181B30', '#5A5AE6', '#9470FF'],
    vars: {
      '--gp-outer-bg': '#0A0B14',
      '--gp-ground': '#101221',
      '--gp-surface': '#181B30',
      '--gp-surface-alt': '#141729',
      '--gp-surface-elevated': '#20243E',
      '--gp-surface-hover': '#252A47',
      '--gp-border': '#262A44',
      '--gp-border-strong': '#34395C',

      '--gp-accent': '#5A5AE6',
      '--gp-accent-hover': '#6B6BF0',
      '--gp-accent-bright': '#8585FF',
      '--gp-accent-glow': '#A992FF',
      '--gp-accent-soft': 'rgba(90, 90, 230, 0.22)',
      '--gp-accent-active-row': 'linear-gradient(90deg, rgba(90, 90, 230, 0.42) 0%, rgba(90, 90, 230, 0.10) 100%)',

      '--gp-text-primary': '#F3F4FA',
      '--gp-text-secondary': '#9EA3C0',
      '--gp-text-muted': '#6B7194',

      '--gp-positive-bg': '#7BE29F',
      '--gp-positive-text': '#0B2415',
      '--gp-warning-bg': 'rgba(245, 158, 11, 0.16)',
      '--gp-warning-text': '#FBBF24',

      '--gp-chart-bar-a': '#9E9EE8',
      '--gp-chart-bar-b': '#5356E8',
      '--gp-chart-ring-1': '#A57CFF',
      '--gp-chart-ring-2': '#6868F6',
      '--gp-chart-ring-3': '#4D4FB3',
      '--gp-chart-ring-4': '#32356B',

      '--gp-heat-0': '#1C2038',
      '--gp-heat-1': '#292F54',
      '--gp-heat-2': '#3B427A',
      '--gp-heat-3': '#5258C4',
      '--gp-heat-4': '#686DF5',

      '--gp-tooltip-bg': '#FFFFFF',
      '--gp-tooltip-text': '#101221',
      '--gp-promo-bg': 'radial-gradient(120% 120% at 50% 0%, #5252CC 0%, #242454 68%, #181B30 100%)',
      '--gp-promo-btn-bg': '#FFFFFF',
      '--gp-promo-btn-text': '#101221',
    },
  },
  'atelier-sand': {
    id: 'atelier-sand',
    name: 'Atelier Alabaster',
    subtitle: 'Warm stone & sage',
    mode: 'light',
    swatches: ['#F6F5F0', '#FFFFFF', '#2F5C48', '#1C2420'],
    vars: {
      '--gp-outer-bg': '#E6E3DA',
      '--gp-ground': '#F6F5F0',
      '--gp-surface': '#FFFFFF',
      '--gp-surface-alt': '#EFEDE6',
      '--gp-surface-elevated': '#FFFFFF',
      '--gp-surface-hover': '#EBE8DF',
      '--gp-border': '#E2DFD5',
      '--gp-border-strong': '#CCC7B8',

      '--gp-accent': '#2F5C48',
      '--gp-accent-hover': '#254A3A',
      '--gp-accent-bright': '#3F6B58',
      '--gp-accent-glow': '#578E76',
      '--gp-accent-soft': 'rgba(47, 92, 72, 0.12)',
      '--gp-accent-active-row': 'linear-gradient(90deg, rgba(47, 92, 72, 0.16) 0%, rgba(47, 92, 72, 0.04) 100%)',

      '--gp-text-primary': '#1A201D',
      '--gp-text-secondary': '#57605B',
      '--gp-text-muted': '#818A85',

      '--gp-positive-bg': '#D4EDE0',
      '--gp-positive-text': '#16452E',
      '--gp-warning-bg': '#FEF3C7',
      '--gp-warning-text': '#92400E',

      '--gp-chart-bar-a': '#B4C7BE',
      '--gp-chart-bar-b': '#2F5C48',
      '--gp-chart-ring-1': '#2F5C48',
      '--gp-chart-ring-2': '#4E8069',
      '--gp-chart-ring-3': '#7BA692',
      '--gp-chart-ring-4': '#B7CEC3',

      '--gp-heat-0': '#EDEBE4',
      '--gp-heat-1': '#D7DFD8',
      '--gp-heat-2': '#A4BFB1',
      '--gp-heat-3': '#5C8D77',
      '--gp-heat-4': '#2F5C48',

      '--gp-tooltip-bg': '#1A201D',
      '--gp-tooltip-text': '#F6F5F0',
      '--gp-promo-bg': 'radial-gradient(120% 120% at 50% 0%, #3F6B58 0%, #1A2420 92%)',
      '--gp-promo-btn-bg': '#FFFFFF',
      '--gp-promo-btn-text': '#1A201D',
    },
  },
};

export function applyThemeToDocument(themeId: ThemeId) {
  const theme = APP_THEMES[themeId];
  if (!theme) return;

  const root = document.documentElement;
  if (theme.mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  Object.entries(theme.vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
}
