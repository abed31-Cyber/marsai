/**
 * DTO & Zod Validation pour le thème du site.
 * Valide le format hex (#RRGGBB ou #RGB) ou rgb/rgba.
 */
import { z } from 'zod';

// Regex pour couleur hex (#fff, #ffffff, #ffffffaa)
const hexColorRegex = /^#([0-9A-Fa-f]{3,4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/;
// Regex pour rgb(a)
const rgbColorRegex = /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(,\s*(0|1|0?\.\d+))?\s*\)$/;

const colorValue = z.string().trim().refine(
  (val) => hexColorRegex.test(val) || rgbColorRegex.test(val),
  { message: 'Invalid color format. Use hex (#ff00aa) or rgb(r,g,b).' }
);

const colorValueOptional = z.preprocess(
  (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
  colorValue.optional()
);

/**
 * Schéma complet pour la mise à jour du thème.
 * Chaque champ est optionnel pour permettre les mises à jour partielles.
 */
export const themeUpdateSchema = z.object({
  // Couleurs principales
  primaryColor:     colorValueOptional,
  secondaryColor:   colorValueOptional,
  accentColor:      colorValueOptional,

  // Backgrounds
  bgDeep:           colorValueOptional,
  bgPrimary:        colorValueOptional,
  bgSecondary:      colorValueOptional,
  bgCard:           colorValueOptional,

  // Textes
  textPrimary:      colorValueOptional,
  textSecondary:    colorValueOptional,
  textMuted:        colorValueOptional,

  // Boutons
  buttonBg:         colorValueOptional,
  buttonText:       colorValueOptional,
  buttonHoverBg:    colorValueOptional,

  // Liens
  linkColor:        colorValueOptional,
  linkHoverColor:   colorValueOptional,

  // Header / Footer
  headerBg:         colorValueOptional,
  footerBg:         colorValueOptional,

  // Gradient
  gradientStart:    colorValueOptional,
  gradientEnd:      colorValueOptional,

  // Mode
  mode: z.enum(['dark', 'light']).optional(),
}).strict();

/**
 * Données par défaut du thème (mode sombre MarsIA)
 */
export const defaultTheme = {
  primaryColor:   '#00f2ff',
  secondaryColor: '#a855f7',
  accentColor:    '#FF9FFC',

  bgDeep:         '#0a0c11',
  bgPrimary:      '#0f1117',
  bgSecondary:    '#131721',
  bgCard:         'rgba(15, 17, 23, 0.8)',

  textPrimary:    '#f1f5f9',
  textSecondary:  '#94a3b8',
  textMuted:      '#64748b',

  buttonBg:       '#00f2ff',
  buttonText:     '#0a0c11',
  buttonHoverBg:  '#00d4e0',

  linkColor:      '#00f2ff',
  linkHoverColor: '#38bdf8',

  headerBg:       '#0f1117',
  footerBg:       '#0a0c11',

  gradientStart:  '#4f46e5',
  gradientEnd:    '#0ea5e9',

  mode:           'dark',
};

/**
 * Schéma complet (non-optionnel, pour la lecture)
 */
export const themeFullSchema = z.object({
  primaryColor:     colorValue,
  secondaryColor:   colorValue,
  accentColor:      colorValue,
  bgDeep:           colorValue,
  bgPrimary:        colorValue,
  bgSecondary:      colorValue,
  bgCard:           z.string(),
  textPrimary:      colorValue,
  textSecondary:    colorValue,
  textMuted:        colorValue,
  buttonBg:         colorValue,
  buttonText:       colorValue,
  buttonHoverBg:    colorValue,
  linkColor:        colorValue,
  linkHoverColor:   colorValue,
  headerBg:         colorValue,
  footerBg:         colorValue,
  gradientStart:    colorValue,
  gradientEnd:      colorValue,
  mode:             z.enum(['dark', 'light']),
});
