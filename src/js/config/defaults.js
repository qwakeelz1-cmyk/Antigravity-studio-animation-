/**
 * Default configuration for Antigravity Documentary Studio.
 * All stage geometry is authored at native 1080x1920 (9:16 vertical).
 */

export const STAGE_CONFIG = Object.freeze({
  width: 1080,
  height: 1920,
  fps: 24,
  aspectRatio: '9:16',
});

export const STORAGE_KEY = 'antigravity_studio_config_v1';

/**
 * Curated documentary color palettes (dark cinema safe, high contrast).
 */
export const ACCENT_PALETTES = Object.freeze([
  { id: 'brass', label: 'Brass', hex: '#cfa15a', rgb: '207, 161, 90' },
  { id: 'silver', label: 'Silver', hex: '#c8cdd4', rgb: '200, 205, 212' },
  { id: 'ochre', label: 'Ochre', hex: '#d17f47', rgb: '209, 127, 71' },
  { id: 'glacier', label: 'Glacier', hex: '#8fb3c4', rgb: '143, 179, 196' },
  { id: 'sage', label: 'Sage', hex: '#9ab09a', rgb: '154, 176, 154' },
]);

/**
 * Act boundaries in seconds for the default 15-second title sequence.
 */
export const ACT_MARKERS = Object.freeze([
  { id: 'ACT I', name: 'Cold Open', start: 0.0, end: 3.6 },
  { id: 'ACT II', name: 'Prologue', start: 3.6, end: 7.6 },
  { id: 'ACT III', name: 'Title Reveal', start: 7.6, end: 11.6 },
  { id: 'ACT IV', name: 'Chapter Slate', start: 11.6, end: 15.0 },
]);

/**
 * Default editable sequence parameters.
 */
export const DEFAULT_SEQUENCE_CONFIG = Object.freeze({
  sequenceId: 'documentary-intro',
  duration: 15.0,
  pace: 1.0,
  loop: true,
  grain: true,
  atmosphere: true,
  safeZone: false,
  accentId: 'brass',
  reelLabel: 'REEL 01',
  seriesLabel: 'ARCHIVE SERIES',
  locationMeta: "ANTARCTICA · 77°50'S · 1958",
  openSubnote: 'FIELD ARCHIVE · EXPEDITION IV',
  quoteEyebrow: 'PROLOGUE',
  quoteLine1: 'Some places remember a world',
  quoteLine2: 'we have never seen.',
  heroKicker: 'A DOCUMENTARY FILM',
  titleLine1: 'SILENT',
  titleLine2: 'FRONTIERS',
  subtitle: 'BENEATH THE ICE',
  chapterLabel: 'CHAPTER I · 77°50′S',
  creditLine: 'ANTIGRAVITY STUDIO · MMXXVI',
});

export function getAccentById(accentId) {
  return ACCENT_PALETTES.find((item) => item.id === accentId) || ACCENT_PALETTES[0];
}
