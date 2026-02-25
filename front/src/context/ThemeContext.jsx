/**
 * ThemeContext — Gestion dynamique du thème MarsIA.
 * 
 * Charge le thème depuis l'API, applique les CSS variables sur :root,
 * et expose des méthodes pour modifier / réinitialiser le thème en temps réel.
 * 
 * Les CSS variables sont appliquées à chaque changement pour une prévisualisation live.
 * La persistance passe par l'API backend (SiteContent avec clé 'theme_config').
 */
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const ThemeContext = createContext();

// Thème par défaut (sombre MarsIA) — en miroir du backend
const defaultTheme = {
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

// Light mode defaults
const lightThemeOverrides = {
  bgDeep:         '#f8fafc',
  bgPrimary:      '#ffffff',
  bgSecondary:    '#f1f5f9',
  bgCard:         'rgba(255, 255, 255, 0.9)',

  textPrimary:    '#0f172a',
  textSecondary:  '#475569',
  textMuted:      '#94a3b8',

  buttonText:     '#ffffff',
  headerBg:       '#ffffff',
  footerBg:       '#f8fafc',

  mode:           'light',
};

/**
 * Mapping clé thème → nom de variable CSS
 */
const CSS_VAR_MAP = {
  primaryColor:   '--theme-primary',
  secondaryColor: '--theme-secondary',
  accentColor:    '--theme-accent',
  bgDeep:         '--theme-bg-deep',
  bgPrimary:      '--theme-bg-primary',
  bgSecondary:    '--theme-bg-secondary',
  bgCard:         '--theme-bg-card',
  textPrimary:    '--theme-text-primary',
  textSecondary:  '--theme-text-secondary',
  textMuted:      '--theme-text-muted',
  buttonBg:       '--theme-button-bg',
  buttonText:     '--theme-button-text',
  buttonHoverBg:  '--theme-button-hover-bg',
  linkColor:      '--theme-link',
  linkHoverColor: '--theme-link-hover',
  headerBg:       '--theme-header-bg',
  footerBg:       '--theme-footer-bg',
  gradientStart:  '--theme-gradient-start',
  gradientEnd:    '--theme-gradient-end',
};

/**
 * Applique toutes les variables CSS du thème sur :root
 * et pose data-theme sur <html> et <body>.
 * Les surcharges visuelles sont 100% gérées dans styles.css via [data-theme].
 */
function applyCSSVariables(theme) {
  const root = document.documentElement;

  // 1. Appliquer chaque variable CSS
  Object.entries(CSS_VAR_MAP).forEach(([key, cssVar]) => {
    if (theme[key]) {
      root.style.setProperty(cssVar, theme[key]);
    }
  });

  // Variables additionnelles pour compatibilité
  if (theme.primaryColor) {
    root.style.setProperty('--primary-color', theme.primaryColor);
  }
  if (theme.buttonHoverBg) {
    root.style.setProperty('--theme-button-hover-bg', theme.buttonHoverBg);
  }

  // 2. Calculer des variables dérivées pour le mode clair avec couleurs customisées
  if (theme.mode === 'light') {
    // En mode clair, adapter les fonds et textes automatiquement
    root.style.setProperty('--theme-border', 'rgba(0,0,0,0.1)');
    root.style.setProperty('--theme-border-subtle', 'rgba(0,0,0,0.05)');
    root.style.setProperty('--theme-overlay', 'rgba(255,255,255,0.6)');
    root.style.setProperty('--theme-card-hover-bg', 'rgba(0,0,0,0.03)');
  } else {
    root.style.setProperty('--theme-border', 'rgba(255,255,255,0.1)');
    root.style.setProperty('--theme-border-subtle', 'rgba(255,255,255,0.05)');
    root.style.setProperty('--theme-overlay', 'rgba(0,0,0,0.4)');
    root.style.setProperty('--theme-card-hover-bg', 'rgba(255,255,255,0.05)');
  }

  // 3. Poser data-theme sur <html> ET <body> pour les sélecteurs CSS
  const mode = theme.mode || 'dark';
  root.setAttribute('data-theme', mode);
  document.body.setAttribute('data-theme', mode);
}

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(defaultTheme);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const initialThemeRef = useRef(defaultTheme);

  // Charger le thème au montage
  useEffect(() => {
    const fetchTheme = async () => {
      try {
        const res = await fetch('/api/site-content/theme');
        if (res.ok) {
          const data = await res.json();
          const merged = { ...defaultTheme, ...data };
          setTheme(merged);
          initialThemeRef.current = merged;
          applyCSSVariables(merged);
        }
      } catch (err) {
        console.error('Erreur chargement thème:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTheme();
  }, []);

  // Appliquer les CSS variables à chaque changement de thème (prévisualisation live)
  useEffect(() => {
    applyCSSVariables(theme);
  }, [theme]);

  /**
   * Modifier une seule couleur du thème (preview en direct, sans sauvegarder)
   */
  const updateColor = useCallback((key, value) => {
    setTheme(prev => ({ ...prev, [key]: value }));
  }, []);

  /**
   * Modifier plusieurs couleurs à la fois
   */
  const updateColors = useCallback((updates) => {
    setTheme(prev => ({ ...prev, ...updates }));
  }, []);

  /**
   * Basculer mode clair / sombre
   */
  const toggleMode = useCallback(() => {
    setTheme(prev => {
      const newMode = prev.mode === 'dark' ? 'light' : 'dark';
      const overrides = newMode === 'light' ? lightThemeOverrides : {
        bgDeep: defaultTheme.bgDeep,
        bgPrimary: defaultTheme.bgPrimary,
        bgSecondary: defaultTheme.bgSecondary,
        bgCard: defaultTheme.bgCard,
        textPrimary: defaultTheme.textPrimary,
        textSecondary: defaultTheme.textSecondary,
        textMuted: defaultTheme.textMuted,
        buttonText: defaultTheme.buttonText,
        headerBg: defaultTheme.headerBg,
        footerBg: defaultTheme.footerBg,
        mode: 'dark',
      };
      return { ...prev, ...overrides };
    });
  }, []);

  /**
   * Sauvegarder le thème dans le backend
   */
  const saveTheme = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const userId = localStorage.getItem('marsai_user_id');
      const res = await fetch('/api/site-content/theme', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId || '',
        },
        body: JSON.stringify(theme),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Erreur de sauvegarde');
      }
      const data = await res.json();
      initialThemeRef.current = { ...theme };
      return { success: true, message: data.message };
    } catch (err) {
      setError(err.message);
      return { success: false, message: err.message };
    } finally {
      setSaving(false);
    }
  }, [theme]);

  /**
   * Réinitialiser vers les valeurs par défaut (backend + local)
   */
  const resetTheme = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const userId = localStorage.getItem('marsai_user_id');
      const res = await fetch('/api/site-content/theme/reset', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId || '',
        },
      });
      if (!res.ok) throw new Error('Erreur reset');
      const data = await res.json();
      setTheme({ ...defaultTheme });
      initialThemeRef.current = { ...defaultTheme };
      return { success: true, message: data.message };
    } catch (err) {
      setError(err.message);
      return { success: false, message: err.message };
    } finally {
      setSaving(false);
    }
  }, []);

  /**
   * Annuler les modifications non sauvegardées
   */
  const discardChanges = useCallback(() => {
    setTheme({ ...initialThemeRef.current });
  }, []);

  /**
   * Vérifier si des modifications non sauvegardées existent
   */
  const hasUnsavedChanges = JSON.stringify(theme) !== JSON.stringify(initialThemeRef.current);

  return (
    <ThemeContext.Provider value={{
      theme,
      defaultTheme,
      loading,
      saving,
      error,
      hasUnsavedChanges,
      updateColor,
      updateColors,
      toggleMode,
      saveTheme,
      resetTheme,
      discardChanges,
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

export { defaultTheme, lightThemeOverrides };
