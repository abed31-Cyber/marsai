import React from 'react';
import { useTranslation } from 'react-i18next';

const LANGS = ['fr', 'en'];

export default function LanguageSwitch() {
  const { i18n } = useTranslation();
  const current = (i18n.resolvedLanguage || i18n.language || 'fr').split('-')[0];

  return (
    <div className="fixed right-4 top-4 z-50 flex items-center gap-1 rounded-full border border-white/15 bg-black/50 p-1 text-xs font-semibold uppercase text-white backdrop-blur">
      {LANGS.map((lng) => {
        const isActive = current === lng;
        return (
          <button
            key={lng}
            type="button"
            onClick={() => i18n.changeLanguage(lng)}
            className={[
              'rounded-full px-3 py-1 transition',
              isActive ? 'bg-white text-black' : 'text-white/70 hover:text-white',
            ].join(' ')}
            aria-pressed={isActive}
          >
            {lng}
          </button>
        );
      })}
    </div>
  );
}
