/**
 * ThemeEditor — Éditeur de thème interactif MarsIA
 * 
 * Interface moderne avec :
 * - Color pickers visuels regroupés par sections (cards)
 * - Prévisualisation live de composants (boutons, header, liens, cartes)
 * - Toggle mode clair/sombre
 * - Presets de thèmes rapides
 * - Sauvegarde / Réinitialisation avec notifications
 * - Animations douces sur les transitions de couleurs
 */
import React, { useState, useCallback } from 'react';
import {
  Save, RotateCcw, Palette, Sun, Moon, Eye, Undo2,
  Paintbrush, Type, MousePointerClick, Link2, Layers,
  Monitor, Sparkles, Check, AlertCircle, X, ChevronDown, ChevronUp
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

// ─── Thèmes prédéfinis ────────────────────────────────────────────────
const PRESETS = [
  {
    name: 'MarsIA Cyberpunk',
    icon: '🚀',
    colors: {
      primaryColor: '#00f2ff', secondaryColor: '#a855f7', accentColor: '#FF9FFC',
      gradientStart: '#4f46e5', gradientEnd: '#0ea5e9',
      buttonBg: '#00f2ff', linkColor: '#00f2ff',
    }
  },
  {
    name: 'Neon Sunset',
    icon: '🌅',
    colors: {
      primaryColor: '#f97316', secondaryColor: '#ec4899', accentColor: '#fbbf24',
      gradientStart: '#f97316', gradientEnd: '#ec4899',
      buttonBg: '#f97316', linkColor: '#f97316',
    }
  },
  {
    name: 'Matrix Green',
    icon: '🟢',
    colors: {
      primaryColor: '#22c55e', secondaryColor: '#14b8a6', accentColor: '#86efac',
      gradientStart: '#22c55e', gradientEnd: '#14b8a6',
      buttonBg: '#22c55e', linkColor: '#22c55e',
    }
  },
  {
    name: 'Royal Purple',
    icon: '👑',
    colors: {
      primaryColor: '#8b5cf6', secondaryColor: '#6366f1', accentColor: '#c084fc',
      gradientStart: '#8b5cf6', gradientEnd: '#6366f1',
      buttonBg: '#8b5cf6', linkColor: '#8b5cf6',
    }
  },
  {
    name: 'Ocean Blue',
    icon: '🌊',
    colors: {
      primaryColor: '#3b82f6', secondaryColor: '#06b6d4', accentColor: '#93c5fd',
      gradientStart: '#3b82f6', gradientEnd: '#06b6d4',
      buttonBg: '#3b82f6', linkColor: '#3b82f6',
    }
  },
  {
    name: 'Rose Gold',
    icon: '✨',
    colors: {
      primaryColor: '#f43f5e', secondaryColor: '#e879f9', accentColor: '#fda4af',
      gradientStart: '#f43f5e', gradientEnd: '#e879f9',
      buttonBg: '#f43f5e', linkColor: '#f43f5e',
    }
  },
];

// ─── Sections de couleurs ──────────────────────────────────────────────
const COLOR_SECTIONS = [
  {
    id: 'main',
    title: 'Couleurs principales',
    icon: Palette,
    iconColor: 'text-cyan-400',
    borderColor: 'border-cyan-500/20',
    fields: [
      { key: 'primaryColor', label: 'Primaire', description: 'Couleur principale du site' },
      { key: 'secondaryColor', label: 'Secondaire', description: 'Accents secondaires' },
      { key: 'accentColor', label: 'Accent', description: 'Points de couleur vifs' },
    ]
  },
  {
    id: 'backgrounds',
    title: 'Arrière-plans',
    icon: Layers,
    iconColor: 'text-purple-400',
    borderColor: 'border-purple-500/20',
    fields: [
      { key: 'bgDeep', label: 'Fond profond', description: 'Arrière-plan principal' },
      { key: 'bgPrimary', label: 'Fond primaire', description: 'Fond des conteneurs' },
      { key: 'bgSecondary', label: 'Fond secondaire', description: 'Fond des sections' },
      { key: 'headerBg', label: 'Header', description: 'Fond du header' },
      { key: 'footerBg', label: 'Footer', description: 'Fond du footer' },
    ]
  },
  {
    id: 'text',
    title: 'Typographie',
    icon: Type,
    iconColor: 'text-green-400',
    borderColor: 'border-green-500/20',
    fields: [
      { key: 'textPrimary', label: 'Texte principal', description: 'Titres et texte important' },
      { key: 'textSecondary', label: 'Texte secondaire', description: 'Descriptions et sous-titres' },
      { key: 'textMuted', label: 'Texte discret', description: 'Légendes et labels' },
    ]
  },
  {
    id: 'buttons',
    title: 'Boutons',
    icon: MousePointerClick,
    iconColor: 'text-orange-400',
    borderColor: 'border-orange-500/20',
    fields: [
      { key: 'buttonBg', label: 'Fond bouton', description: 'Couleur de fond primaire' },
      { key: 'buttonText', label: 'Texte bouton', description: 'Couleur du texte' },
      { key: 'buttonHoverBg', label: 'Hover bouton', description: 'Fond au survol' },
    ]
  },
  {
    id: 'links',
    title: 'Liens & Gradients',
    icon: Link2,
    iconColor: 'text-pink-400',
    borderColor: 'border-pink-500/20',
    fields: [
      { key: 'linkColor', label: 'Couleur lien', description: 'Liens cliquables' },
      { key: 'linkHoverColor', label: 'Hover lien', description: 'Liens au survol' },
      { key: 'gradientStart', label: 'Gradient début', description: 'Début des dégradés' },
      { key: 'gradientEnd', label: 'Gradient fin', description: 'Fin des dégradés' },
    ]
  },
];

// ─── Color Picker Individuel ───────────────────────────────────────────
function ColorPickerField({ label, description, value, onChange }) {
  const inputRef = React.useRef(null);

  return (
    <div className="group flex items-center gap-3 p-3 rounded-xl bg-white/2 hover:bg-white/5 border border-white/5 hover:border-white/10 transition-all duration-300">
      {/* Swatch cliquable → ouvre le vrai color picker natif */}
      <label className="relative cursor-pointer shrink-0">
        <div
          className="w-10 h-10 rounded-lg border-2 border-white/20 shadow-lg transition-all duration-300 hover:scale-110 hover:border-white/40"
          style={{ backgroundColor: value }}
        />
        <input
          ref={inputRef}
          type="color"
          value={value?.startsWith('#') ? value.substring(0, 7) : '#000000'}
          onChange={(e) => onChange(e.target.value)}
          className="sr-only"
          title={label}
        />
      </label>

      {/* Label + description */}
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-white/90">{label}</div>
        <div className="text-[11px] text-t-muted truncate">{description}</div>
      </div>

      {/* Hex value input */}
      <input
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-24 text-xs font-mono bg-black/30 border border-white/10 rounded-lg px-2 py-1.5 text-t-text-sub focus:border-cyan-500/50 focus:outline-none transition-colors text-center"
        spellCheck={false}
      />

      {/* Bouton explicite pour ouvrir le picker */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all text-t-muted hover:text-white"
        title="Ouvrir le sélecteur de couleur"
      >
        <Palette size={14} />
      </button>
    </div>
  );
}

// ─── Section Card Pliable ──────────────────────────────────────────────
function ColorSection({ section, theme, onColorChange }) {
  const [expanded, setExpanded] = useState(true);
  const Icon = section.icon;

  return (
    <div className={`rounded-2xl border ${section.borderColor} bg-t-surface/80 overflow-hidden transition-all duration-500`}>
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 p-5 hover:bg-white/2 transition-colors"
      >
        <div className={`p-2 rounded-lg bg-white/5 ${section.iconColor}`}>
          <Icon size={18} />
        </div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-white flex-1 text-left">
          {section.title}
        </h3>
        <span className="text-xs text-t-muted mr-2">{section.fields.length} couleurs</span>
        {expanded ? <ChevronUp size={16} className="text-t-muted" /> : <ChevronDown size={16} className="text-t-muted" />}
      </button>

      {/* Fields */}
      <div
        className={`transition-all duration-500 ease-in-out overflow-hidden ${
          expanded ? 'max-h-150 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-5 pb-5 space-y-2">
          {section.fields.map((field) => (
            <ColorPickerField
              key={field.key}
              label={field.label}
              description={field.description}
              value={theme[field.key] || '#000000'}
              onChange={(val) => onColorChange(field.key, val)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Notification Toast ────────────────────────────────────────────────
function Toast({ message, type, onClose }) {
  const bgColor = type === 'success' ? 'border-green-500/30 bg-green-500/10' : 'border-red-500/30 bg-red-500/10';
  const textColor = type === 'success' ? 'text-green-400' : 'text-red-400';
  const IconEl = type === 'success' ? Check : AlertCircle;

  return (
    <div className={`fixed top-6 right-6 z-100 flex items-center gap-3 px-5 py-3 rounded-xl border ${bgColor} backdrop-blur-xl shadow-2xl animate-slide-in-toast`}>
      <IconEl size={18} className={textColor} />
      <span className={`text-sm font-medium ${textColor}`}>{message}</span>
      <button onClick={onClose} className="ml-2 text-t-muted hover:text-white transition-colors">
        <X size={14} />
      </button>
    </div>
  );
}

// ─── Live Preview ──────────────────────────────────────────────────────
function LivePreview({ theme }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-t-surface/80 p-6 space-y-6">
      <div className="flex items-center gap-3 border-b border-white/5 pb-4">
        <div className="p-2 rounded-lg bg-white/5 text-cyan-400">
          <Eye size={18} />
        </div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-white">
          Prévisualisation en direct
        </h3>
      </div>

      {/* Mini site preview */}
      <div
        className="rounded-xl overflow-hidden border border-white/10 transition-all duration-500"
        style={{ backgroundColor: theme.bgDeep }}
      >
        {/* Fake Header */}
        <div
          className="px-4 py-3 flex items-center justify-between border-b transition-all duration-500"
          style={{ backgroundColor: theme.headerBg, borderColor: `${theme.primaryColor}20` }}
        >
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md transition-all duration-500" style={{ background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})` }} />
            <span className="text-xs font-bold tracking-widest transition-all duration-500" style={{ color: theme.textPrimary }}>MARS.AI</span>
          </div>
          <div className="flex gap-3">
            {['Accueil', 'Films', 'Contact'].map((nav) => (
              <span key={nav} className="text-[10px] transition-all duration-500 cursor-pointer hover:opacity-80" style={{ color: theme.linkColor }}>{nav}</span>
            ))}
          </div>
        </div>

        {/* Fake Hero */}
        <div className="px-6 py-8 text-center transition-all duration-500" style={{ backgroundColor: theme.bgPrimary }}>
          <h2 className="text-lg font-black uppercase tracking-wider mb-2 transition-all duration-500" style={{ color: theme.textPrimary }}>
            IMAGINEZ DES FUTURS
          </h2>
          <p className="text-[11px] mb-4 transition-all duration-500" style={{ color: theme.textSecondary }}>
            Le 1er festival mondial dédié à la narration générative.
          </p>
          
          {/* Button preview */}
          <button
            className="px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-500 hover:opacity-90"
            style={{
              backgroundColor: theme.buttonBg,
              color: theme.buttonText,
              boxShadow: `0 0 20px ${theme.buttonBg}40`,
            }}
          >
            Découvrir
          </button>
        </div>

        {/* Fake Cards */}
        <div className="px-4 py-4 grid grid-cols-3 gap-2 transition-all duration-500" style={{ backgroundColor: theme.bgSecondary }}>
          {['Card 1', 'Card 2', 'Card 3'].map((card) => (
            <div
              key={card}
              className="rounded-lg p-3 border transition-all duration-500"
              style={{
                backgroundColor: theme.bgCard?.startsWith('rgba') ? theme.bgCard : theme.bgCard,
                borderColor: `${theme.primaryColor}15`,
              }}
            >
              <div className="w-full h-6 rounded mb-2 transition-all duration-500" style={{ background: `linear-gradient(135deg, ${theme.gradientStart}, ${theme.gradientEnd})`, opacity: 0.6 }} />
              <div className="text-[9px] font-bold mb-1 transition-all duration-500" style={{ color: theme.textPrimary }}>{card}</div>
              <div className="text-[8px] transition-all duration-500" style={{ color: theme.textMuted }}>Description</div>
            </div>
          ))}
        </div>

        {/* Fake Footer */}
        <div
          className="px-4 py-3 border-t text-center transition-all duration-500"
          style={{ backgroundColor: theme.footerBg, borderColor: `${theme.primaryColor}10` }}
        >
          <span className="text-[9px] transition-all duration-500" style={{ color: theme.textMuted }}>
            © 2026 MARS.AI — Festival du cinéma génératif
          </span>
        </div>
      </div>

      {/* Component samples */}
      <div className="space-y-3">
        <p className="text-[10px] text-t-muted uppercase tracking-widest font-bold">Composants</p>

        {/* Buttons row */}
        <div className="flex flex-wrap gap-2">
          <button
            className="px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all duration-500"
            style={{ backgroundColor: theme.buttonBg, color: theme.buttonText }}
          >
            Primaire
          </button>
          <button
            className="px-4 py-1.5 rounded-lg text-[11px] font-bold border transition-all duration-500"
            style={{ borderColor: theme.primaryColor, color: theme.primaryColor }}
          >
            Outline
          </button>
          <button
            className="px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all duration-500"
            style={{ background: `linear-gradient(135deg, ${theme.gradientStart}, ${theme.gradientEnd})`, color: '#fff' }}
          >
            Gradient
          </button>
        </div>

        {/* Links */}
        <div className="flex gap-4">
          <span className="text-[11px] underline cursor-pointer transition-all duration-500" style={{ color: theme.linkColor }}>Lien normal</span>
          <span className="text-[11px] underline cursor-pointer transition-all duration-500" style={{ color: theme.linkHoverColor }}>Lien hover</span>
          <span className="text-[11px] transition-all duration-500" style={{ color: theme.accentColor }}>Accent</span>
        </div>

        {/* Text samples */}
        <div className="space-y-1">
          <p className="text-sm font-bold transition-all duration-500" style={{ color: theme.textPrimary }}>Texte principal</p>
          <p className="text-xs transition-all duration-500" style={{ color: theme.textSecondary }}>Texte secondaire — description</p>
          <p className="text-[11px] transition-all duration-500" style={{ color: theme.textMuted }}>Texte discret — légendes</p>
        </div>

        {/* Gradient bar */}
        <div
          className="h-2 rounded-full transition-all duration-500"
          style={{ background: `linear-gradient(90deg, ${theme.gradientStart}, ${theme.primaryColor}, ${theme.gradientEnd})` }}
        />
      </div>
    </div>
  );
}

// ─── Composant Principal ───────────────────────────────────────────────
export default function ThemeEditor() {
  const {
    theme,
    saving,
    hasUnsavedChanges,
    updateColor,
    updateColors,
    toggleMode,
    saveTheme,
    resetTheme,
    discardChanges,
  } = useTheme();

  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSave = async () => {
    const result = await saveTheme();
    showToast(
      result.success ? '✅ Thème sauvegardé avec succès !' : `❌ ${result.message}`,
      result.success ? 'success' : 'error'
    );
  };

  const handleReset = async () => {
    if (!window.confirm('Voulez-vous vraiment réinitialiser le thème aux valeurs par défaut ?')) return;
    const result = await resetTheme();
    showToast(
      result.success ? '🔄 Thème réinitialisé' : `❌ ${result.message}`,
      result.success ? 'success' : 'error'
    );
  };

  const applyPreset = (preset) => {
    updateColors(preset.colors);
    showToast(`🎨 Preset "${preset.name}" appliqué — pensez à sauvegarder`, 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in-theme">
      {/* Toast notification */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header bar */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-lg bg-linear-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/20">
            <Paintbrush className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white uppercase tracking-wider">
              Éditeur de Thème
            </h2>
            <p className="text-xs text-t-muted font-mono">
              :: PERSONNALISATION VISUELLE DU SITE
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Mode toggle */}
          <button
            onClick={toggleMode}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border transition-all text-xs font-bold uppercase tracking-wider
              border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20"
          >
            {theme.mode === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            Mode {theme.mode === 'dark' ? 'Clair' : 'Sombre'}
          </button>

          {/* Discard */}
          {hasUnsavedChanges && (
            <button
              onClick={discardChanges}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border transition-all text-xs font-bold uppercase tracking-wider
                border-white/10 bg-white/5 text-t-text-sub hover:bg-white/10 hover:text-white"
            >
              <Undo2 size={14} /> Annuler
            </button>
          )}

          {/* Reset */}
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border transition-all text-xs font-bold uppercase tracking-wider
              border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20"
            disabled={saving}
          >
            <RotateCcw size={14} /> Reset
          </button>

          {/* Save */}
          <button
            onClick={handleSave}
            disabled={saving || !hasUnsavedChanges}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg border transition-all text-xs font-bold uppercase tracking-wider
              ${hasUnsavedChanges
                ? 'border-cyan-500/30 bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                : 'border-white/10 bg-white/5 text-t-muted cursor-not-allowed'
              }`}
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
            ) : (
              <Save size={14} />
            )}
            {saving ? 'Sauvegarde...' : 'Sauvegarder'}
          </button>
        </div>
      </div>

      {/* Unsaved indicator */}
      {hasUnsavedChanges && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-amber-500/20 bg-amber-500/5">
          <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-xs text-amber-400">Modifications non sauvegardées</span>
        </div>
      )}

      {/* Presets */}
      <div className="rounded-2xl border border-white/10 bg-t-surface/80 p-5">
        <div className="flex items-center gap-3 mb-4">
          <Sparkles size={16} className="text-amber-400" />
          <span className="text-xs font-bold text-white uppercase tracking-wider">Presets rapides</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.name}
              onClick={() => applyPreset(preset)}
              className="group flex flex-col items-center gap-2 p-3 rounded-xl border border-white/5 bg-white/2 hover:bg-white/6 hover:border-white/20 transition-all duration-300"
            >
              <div className="flex gap-1">
                {Object.values(preset.colors).slice(0, 3).map((color, i) => (
                  <div
                    key={i}
                    className="w-4 h-4 rounded-full border border-white/20 transition-transform duration-300 group-hover:scale-110"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <span className="text-[10px] text-t-text-sub group-hover:text-white transition-colors truncate w-full text-center">
                {preset.icon} {preset.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: color sections + live preview */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Color Sections (3/5 de la largeur) */}
        <div className="xl:col-span-3 space-y-4">
          {COLOR_SECTIONS.map((section) => (
            <ColorSection
              key={section.id}
              section={section}
              theme={theme}
              onColorChange={updateColor}
            />
          ))}
        </div>

        {/* Live Preview (2/5 sticky) */}
        <div className="xl:col-span-2">
          <div className="sticky top-24">
            <LivePreview theme={theme} />
          </div>
        </div>
      </div>

      {/* Animations CSS */}
      <style>{`
        @keyframes slide-in-toast {
          from { transform: translateX(100px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .animate-slide-in-toast {
          animation: slide-in-toast 0.3s ease-out;
        }
        @keyframes fade-in-theme {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-theme {
          animation: fade-in-theme 0.4s ease-out;
        }
      `}</style>
    </div>
  );
}
