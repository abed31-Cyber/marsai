import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../api';
import toast from "react-hot-toast";

export default function NewslettersLayout() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const { i18n } = useTranslation();

  useEffect(() => {
    if (!message) return;
    if (message.includes("réussie")) {
      toast.success(message);
      return;
    }
    toast.error(message);
  }, [message]);

  const handleSubmit = async () => {
    console.log(email)
    if (!email.trim()) {
      setMessage("Veuillez entrer un email");
      return;
    }

    setLoading(true);
    try {
      console.log(email)
      const lang = (i18n.resolvedLanguage || i18n.language || 'fr').split('-')[0];
      // const res = await api.post('/newsletters', {
      //   email: email,
      //   language_pref: ['fr', 'en'].includes(lang) ? lang : 'fr',
      //   consent_at: new Date().toISOString()
      // });
      const headers = new Headers()
      headers.append("Content-type","application/json")
      const res = await fetch("/api/newsletters", {
        body: JSON.stringify({
          email: email,
          language_pref: ['fr', 'en'].includes(lang) ? lang : 'fr',
          consent_at: new Date().toISOString()
        }),
        headers,
        method : "POST"
      })
      console.log(await res.json())
      setMessage("Inscription réussie !");
      setEmail("");

    } catch (error) {
      console.error(error);
      const errMsg = error.response?.data?.error;
      if (errMsg === 'EMAIL_ALREADY_REGISTERED') {
        setMessage("Cet email est déjà inscrit à la newsletter.");
      } else {
        setMessage(errMsg || "Le service est indisponible");
      }
    } finally {
      setLoading(false);
    }
  }
  return (
    <div>
      <h4 className="font-bold mb-6 text-sm uppercase tracking-wider">Restez informé</h4>

      <div className="flex flex-col gap-3">
        <input
          type="email"
          onInput={(event) => setEmail(event.target.value)}
          placeholder="Votre email"
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-orange-500 text-sm text-white"
        />
        <button disabled={loading} className="w-full py-3 bg-orange-500 text-white font-bold rounded-lg hover:bg-orange-600 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed" onClick={handleSubmit}>
          S'inscrire
        </button>
      </div>
    </div>
  );
}
