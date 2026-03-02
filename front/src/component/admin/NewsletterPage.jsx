import React, { useState } from "react";
import AdminLayout from "./AdminLayout";
import { Mail, Send, CheckCircle, AlertTriangle, Users, RefreshCcw } from "lucide-react";
import api from "../../api"; // Assurez-vous que le chemin est correct vers votre instance axios

export default function NewsletterPage() {
  const [formData, setFormData] = useState({
    subject: "",
    content: "", 
    name: "" // Nom interne pour Resend
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // 'success' | 'error' | null
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.subject || !formData.content) {
      setMessage("Veuillez remplir le sujet et le contenu.");
      setStatus("error");
      return;
    }

    if (!window.confirm("Êtes-vous sûr de vouloir envoyer cette newsletter à TOUS les abonnés ?")) {
      return;
    }

    setLoading(true);
    setStatus(null);
    setMessage("");

    try {
      
      // const response = await api.post("/newsletters/broadcast", {
      //   subject: formData.subject,
      //   content: formData.content, // Pour l'instant on envoie du HTML brut ou texte
      //   name: formData.name
      // });

      const headers = new Headers()
      headers.append("Content-type","application/json")
      const res = await fetch("/api/newsletters/broadcast",{
        body: JSON.stringify({
          subject: formData.subject,
          content: formData.content,
          name: formData.name,
        }),
        headers,
        method: "POST"
      })
      //console.log(await res.json())
      
      setStatus("success");
      setMessage("La newsletter a été envoyée avec succès !");
      setFormData({ subject: "", content: "", name: "" }); // Reset form
    } catch (error) {
      console.error(error);
      setStatus("error");
      const errData = error.response?.data;
      let errorMsg = errData?.message || errData?.error?.message || "Une erreur est survenue lors de l'envoi.";
      if (errData?.details) {
        errorMsg += ` (${errData.details})`;
      }
      setMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    if (!window.confirm("Voulez-vous synchroniser tous les abonnés de la base de données vers Resend ?")) {
      return;
    }
    
    setLoading(true);
    setMessage("Synchronisation en cours...");
    setStatus(null);

    try {
      const response = await api.post("/newsletters/sync");
      const { success, failed } = response.data.stats || {};
      setStatus("success");
      setMessage(`Synchronisation terminée : ${success} succès, ${failed} échecs.`);
    } catch (error) {
      console.error(error);
      setStatus("error");
      setMessage("Erreur lors de la synchronisation des contacts.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="font-system min-h-screen bg-t-bg-deep text-t-text">
        <div className="px-6 pt-8 pb-6 lg:px-8 max-w-[1200px] mx-auto">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
                Newsletters & Broadcasts
              </h1>
              <p className="text-t-text-sub text-sm">
                Envoyez des campagnes d'emails à tous vos abonnés via Resend.
              </p>
            </div>
            
            <button
              onClick={handleSync}
              disabled={loading}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-t-text rounded-lg transition-colors border border-white/10 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCcw size={16} className={loading ? "animate-spin" : ""} />
              Synchroniser Audience
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Formulaire d'envoi */}
            <div className="lg:col-span-2">
              <div className="bg-t-bg border border-white/5 rounded-xl p-6 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Mail size={120} className="text-cyan-500" />
                </div>

                <form onSubmit={handleSubmit} className="relative z-10 flex flex-col gap-6">
                  
                  {/* Status Messages */}
                  {status === "success" && (
                    <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-lg flex items-center gap-3">
                      <CheckCircle size={20} />
                      {message}
                    </div>
                  )}
                  {status === "error" && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-lg flex items-center gap-3">
                      <AlertTriangle size={20} />
                      {message}
                    </div>
                  )}

                  {/* Fields */}
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-t-text-sub">Nom de la campagne (Interne)</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Ex: Newsletter Mars 2026 - Lancement"
                      className="bg-black/40 border border-white/10 rounded-lg p-3 text-t-text focus:outline-none focus:border-cyan-500/50 transition-colors"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-t-text-sub">Objet de l'email *</label>
                    <input
                      type="text"
                      name="subject"
                      required
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="Sujet accrocheur pour vos abonnés"
                      className="bg-black/40 border border-white/10 rounded-lg p-3 text-t-text focus:outline-none focus:border-cyan-500/50 transition-colors font-medium"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-t-text-sub">Contenu (HTML) *</label>
                    <div className="relative">
                      <textarea
                        name="content"
                        required
                        value={formData.content}
                        onChange={handleChange}
                        rows={12}
                        placeholder="<h1>Bonjour</h1><p>Votre contenu ici...</p>"
                        className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-t-text font-mono text-sm focus:outline-none focus:border-cyan-500/50 transition-colors resize-y"
                      />
                      <div className="absolute bottom-3 right-3 text-xs text-t-muted">
                        HTML supporté
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                    <p className="text-xs text-t-muted max-w-[60%]">
                      <AlertTriangle size={14} className="inline mr-1 text-yellow-500" />
                      Attention : Cet email sera envoyé immédiatement à toute l'audience configurée dans Resend.
                    </p>
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-medium py-3 px-6 rounded-lg shadow-lg shadow-cyan-900/20 flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>Envoi en cours...</>
                      ) : (
                        <>
                          <Send size={18} />
                          Envoyer le Broadcast
                        </>
                      )}
                    </button>
                  </div>

                </form>
              </div>
            </div>

            {/* Side Panel Info */}
            <div className="flex flex-col gap-6">
              <div className="bg-t-bg border border-white/5 rounded-xl p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Users size={18} className="text-purple-400" />
                  Guide Rapide
                </h3>
                <ul className="space-y-4 text-sm text-t-text-sub">
                  <li className="flex gap-3">
                    <span className="bg-white/5 w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5">1</span>
                    <span>Rédigez votre contenu en HTML. Utilisez des balises simples comme <code>&lt;h1&gt;</code>, <code>&lt;p&gt;</code>, <code>&lt;a&gt;</code>.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="bg-white/5 w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5">2</span>
                    <span>Le nom de la campagne sert uniquement à votre organisation interne dans le dashboard Resend.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="bg-white/5 w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5">3</span>
                    <span>Une fois envoyé, vous ne pouvez pas annuler. Relisez bien !</span>
                  </li>
                </ul>
              </div>
            </div>

          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
