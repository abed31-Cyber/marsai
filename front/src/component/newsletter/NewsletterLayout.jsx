import React, { useState } from 'react';
import { useTranslation } from 'react-i18next'; // Si tu utilises i18next
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../../api';

export default function NewslettersLayout() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(null); // null, { type: 'success' | 'error', text: '' }
  const [loading, setLoading] = useState(false);
  const { i18n, t } = useTranslation();

  const handleSubmit = async (e) => {
    e.preventDefault(); // Empêche le rechargement de la page
    
    if (!email.trim()) {
      setMessage({ type: 'error', text: t("Veuillez entrer un email valide.") });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      // Détection de la langue propre (fr ou en, par défaut fr)
      const currentLang = i18n?.language || 'fr';
      const lang = currentLang.startsWith('en') ? 'en' : 'fr';

      // await api.post('/newsletters', {
      //   email: email,
      //   language_pref: lang,
      //   consent_at: new Date().toISOString()
      // });

      const headers = new Headers()
      headers.append("Content-type","application/json")
      const res = await fetch("/api/newsletters/",{
        body: JSON.stringify({
          email: email,
          language_pref: lang,
          consent_at: new Date().toISOString(),
        }),
        headers,
        method: "POST"
      })

      setMessage({ type: 'success', text: t("Inscription réussie ! Merci.") });
      setEmail(""); // Vide le champ (grâce à value={email})

    } catch (error) {
      console.error(error);
      const errorResponse = error.response?.data?.error;
      
      if (errorResponse === 'EMAIL_ALREADY_REGISTERED' || error.response?.status === 409) {
        setMessage({ type: 'error', text: t("Cet email est déjà inscrit.") });
      } else {
        setMessage({ type: 'error', text: t("Service indisponible, réessayez plus tard.") });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h4 className="font-bold mb-6 text-sm uppercase tracking-wider text-white border-l-2 theme-border pl-3">
        {t("Restez informé")}
      </h4>

      {/* Utilisation d'une balise form pour gérer la touche "Entrée" */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="relative">
          <input
            type="email"
            required
            value={email} // Indispensable pour vider le champ après envoi
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("Votre email")}
            disabled={loading}
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none theme-focus text-sm text-white placeholder-slate-500 transition-all disabled:opacity-50"
          />
        </div>

        <button 
          type="submit" 
          disabled={loading} 
          className="w-full py-3 theme-btn font-bold rounded-lg transition-colors text-sm disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              {t("Envoi...")}
            </>
          ) : (
            t("S'inscrire (newsletter)")
          )}
        </button>

        {/* Message de feedback amélioré */}
        {message && (
          <div className={`text-xs mt-1 p-2 rounded border flex items-center gap-2 ${
            message.type === 'success' 
              ? 'bg-green-500/10 border-green-500/20 text-green-400' 
              : 'bg-red-500/10 border-red-500/20 text-red-400'
          }`}>
            {message.type === 'success' ? <CheckCircle size={14}/> : <AlertCircle size={14}/>}
            {message.text}
          </div>
        )}
      </form>
    </div>
  );
}
