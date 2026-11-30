/**
 * Brekup · Color scales · v1
 * Source: Figma "Breakup" → Tints & shades (node 2049:446)
 *
 * `palette` holds raw hex primitives (for canvas, charts, inline styles).
 * `colors` holds semantic tokens; prefer these in components.
 * The same values exist as CSS variables in src/styles/colors.css
 * and as Tailwind classes (e.g. `bg-brk-cherry-500`, `text-brk-text-cream`).
 */

export const palette = {
  neutral: {
    50: '#F6EEE3', // cream
    100: '#EAE1D6',
    200: '#D2C7BD',
    300: '#BAAEA4',
    400: '#A3958C', // smoke
    500: '#867972',
    600: '#6B5F59', // ash
    700: '#524746',
    800: '#3B3034', // chrome
    850: '#261D20', // vinyl
    900: '#1A1416', // booth
    950: '#0E0B0D', // ink
  },
  cherry: {
    50: '#FFF5F5',
    100: '#FFD5D6',
    200: '#FFB4B7',
    300: '#FF9299',
    400: '#FF6D7B',
    500: '#FF3D5E', // base
    600: '#D62E4C',
    700: '#AF203B',
    800: '#89122A',
    900: '#65041B',
    950: '#43000C',
  },
  cobalt: {
    50: '#F2F6FF',
    100: '#CCDBFF',
    200: '#A7BFFF',
    300: '#83A2FF',
    400: '#6184FF',
    500: '#4361FF', // base
    600: '#3750D8',
    700: '#2B40B3',
    800: '#1F308F',
    900: '#14216C',
    950: '#0A134B',
  },
  lime: {
    50: '#FCFFF6',
    100: '#EFFFC6',
    200: '#E3FF8F',
    300: '#D7FF3D', // base
    400: '#BADE2B',
    500: '#9EBE17',
    600: '#839E00',
    700: '#698000',
    800: '#506300',
    900: '#384800',
    950: '#222E00',
  },
  amber: {
    50: '#FFFBF5',
    100: '#FFEACE',
    200: '#FFD9A6',
    300: '#FFC77B',
    400: '#FFB547', // base
    500: '#DA9937',
    600: '#B77E27',
    700: '#956417',
    800: '#744C05',
    900: '#543400',
    950: '#371E00',
  },
} as const;

export const colors = {
  bg: {
    ink: palette.neutral[950],
    booth: palette.neutral[900],
    vinyl: palette.neutral[850],
  },
  line: {
    chrome: palette.neutral[800],
  },
  text: {
    cream: palette.neutral[50],
    smoke: palette.neutral[400],
    ash: palette.neutral[600],
  },
  accent: {
    cherry: palette.cherry[500],
    cobalt: palette.cobalt[500],
    lime: palette.lime[300],
    amber: palette.amber[400],
  },
} as const;

export type PaletteColor = keyof typeof palette;
