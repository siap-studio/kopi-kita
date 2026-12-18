import { Platform } from 'react-native';

/** Brand palettes. Swap ACTIVE to re-skin the whole app. */
const PALETTES = {
  tileGreen: { brand: '#1F5C4A', brandDeep: '#16443A', brandSoft: '#E1ECE5', accent: '#F2C14E', accentSoft: '#FBF0D2' },
  tehTarik: { brand: '#96501E', brandDeep: '#3A2417', brandSoft: '#F4E4D3', accent: '#F2C14E', accentSoft: '#FBF0D2' },
  enamelBlue: { brand: '#1E4E8C', brandDeep: '#163A69', brandSoft: '#E2EAF5', accent: '#E8833A', accentSoft: '#FCE9DA' },
  kopiSambal: { brand: '#3B2418', brandDeep: '#2A1910', brandSoft: '#EFE3D9', accent: '#C2412D', accentSoft: '#F7E1DC' },
} as const;

export const ACTIVE_PALETTE: keyof typeof PALETTES = 'tehTarik';
const p = PALETTES[ACTIVE_PALETTE];

export const colors = {
  paper: '#F6F1E7',
  card: '#FFFDF8',
  sunk: '#EFE8DA',
  ink: '#231A14',
  body: '#45392F',
  muted: '#7C7466',
  faint: '#A79F90',
  line: '#E4DCCB',
  brand: p.brand,
  brandDeep: p.brandDeep,
  brandSoft: p.brandSoft,
  kopi: '#6B3E26',
  chili: '#C2412D',
  chiliSoft: '#F7E1DC',
  butter: p.accent,
  butterSoft: p.accentSoft,
  white: '#FFFFFF',
};

export const fonts = {
  display: 'Fraunces_600SemiBold',
  displayItalic: 'Fraunces_500Medium_Italic',
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 12, lg: 18, xl: 24, pill: 999 };

export const shadow = Platform.select({
  ios: { shadowColor: '#3A2A1A', shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
  android: { elevation: 3 },
  default: { boxShadow: '0 6px 18px rgba(58,42,26,0.08)' } as object,
});

export const rm = (n: number) => `RM${n.toFixed(2)}`;
