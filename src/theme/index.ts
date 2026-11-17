/** Zentrale Farben und Abstände. Die Akzentfarbe wird nur hier geändert
 *  (und in targets/workout-widget/WorkoutLiveActivity.swift). */
export const colors = {
  background: '#0B0C0E',
  surface: '#16181C',
  surfaceRaised: '#1F2228',
  border: '#2A2E36',
  text: '#F4F5F7',
  textMuted: '#9AA1AD',
  textFaint: '#5E6570',
  accent: '#2ED3F5',
  accentSoft: 'rgba(46, 211, 245, 0.14)',
  onAccent: '#04141A',
  danger: '#FF5A5F',
  success: '#3DDC84',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;

export const font = {
  title: { fontSize: 28, fontWeight: '700' },
  heading: { fontSize: 17, fontWeight: '600' },
  body: { fontSize: 16 },
  small: { fontSize: 14 },
  caption: { fontSize: 12 },
} as const;
