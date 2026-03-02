import React, { useEffect, useMemo, useState } from "react";
import { Globe, Handshake, Image as ImageIcon, Search, Plus, Trash2, Edit2, X, Save } from "lucide-react";
import AdminLayout from "./AdminLayout";
import { useTranslation } from "react-i18next";
import { getAllPartners, createPartner, updatePartner, deletePartner } from "../../services/partners";


/**
 * @param {Array} items - Liste des partenaires avec { link, text, image }
 * @param {number} speed - Vitesse de défilement (plus bas = plus rapide)   
 * @param {string} textColor - Couleur du texte des partenaires
 * @param {string} bgColor - Couleur de fond du menu
 * @param {string} marqueeBgColor - Couleur de fond du défilement
 * @param {string} marqueeTextColor - Couleur du texte dans le défilement
 * @param {string} borderColor - Couleur de la bordure des items
 */


const normalize = (value) => String(value ?? "").trim().toLowerCase();

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("fr-FR");
};

const toHref = (url) => {
  const trimmed = String(url || "").trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

export default function PartnersPage() {
  const { t } = useTranslation();
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState(null);
  const [formData, setFormData] = useState({ name: "", logo_url: "", website_url: "", prices_id: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPartners();
  }, []);

  const loadPartners = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllPartners();
      setPartners(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Impossible de charger les partenaires.");
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingPartner(null);
    setFormData({ name: "", logo_url: "", website_url: "", prices_id: "" });
    setModalOpen(true);
  };

  const openEditModal = (partner) => {
    setEditingPartner(partner);
    setFormData({
      name: partner.name || "",
      logo_url: partner.logo_url || "",
      website_url: partner.website_url || "",
      prices_id: partner.prices_id || "",
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingPartner(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...formData,
        prices_id: formData.prices_id ? Number(formData.prices_id) : null,
      };

      if (editingPartner) {
        await updatePartner(editingPartner.id, payload);
      } else {
        await createPartner(payload);
      }
      closeModal();
      loadPartners();
    } catch (err) {
      alert("Erreur lors de l'enregistrement: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t("Êtes-vous sûr de vouloir supprimer ce partenaire ?"))) return;
    try {
      await deletePartner(id);
      loadPartners();
    } catch (err) {
      alert("Erreur lors de la suppression: " + err.message);
    }
  };

  const filteredPartners = useMemo(() => {
    const needle = normalize(query);
    const sorted = [...partners].sort((a, b) => {
      const da = new Date(a?.created_at || 0).getTime() || 0;
      const db = new Date(b?.created_at || 0).getTime() || 0;
      return db - da;
    });

    if (!needle) return sorted;

    return sorted.filter((partner) => {
      const haystack = [partner?.id, partner?.name, partner?.website_url, partner?.prices_id]
        .map((item) => normalize(item))
        .join(" ");
      return haystack.includes(needle);
    });
  }, [partners, query]);

  const withWebsite = useMemo(
    () => partners.filter((partner) => String(partner?.website_url || "").trim()).length,
    [partners]
  );

  const withLogo = useMemo(
    () => partners.filter((partner) => String(partner?.logo_url || "").trim()).length,
    [partners]
  );

  return (
    <AdminLayout>
      <div className="min-h-screen bg-t-bg-deep text-t-text selection:bg-cyan-500/30 relative">
        <div className="mx-auto max-w-7xl px-6 pb-10 pt-8 lg:px-8">
          
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded border border-cyan-500/20 bg-cyan-500/10 p-2 shadow-[0_0_15px_rgba(0,242,255,0.3)]">
                <Handshake className="h-6 w-6 text-t-primary" strokeWidth={2} />
              </div>
              <div>
                <h1 className="text-3xl font-black uppercase tracking-widest text-white lg:text-4xl">
                  {t("Partenaires")}
                </h1>
                <p className="font-mono text-xs text-t-muted">
                  {filteredPartners.length} / {partners.length}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <label className="flex min-w-70 items-center gap-2 rounded-xl border border-white/10 bg-t-surface/80 px-3 py-2">
                <Search className="h-4 w-4 text-t-text-sub" />
                <input
                  type="text"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Rechercher nom, website..."
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-t-muted"
                />
              </label>
              
              <button
                onClick={openCreateModal}
                className="flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2 font-bold text-white transition-transform hover:scale-105 hover:bg-cyan-500"
              >
                <Plus className="h-4 w-4" />
                <span>{t("Ajouter")}</span>
              </button>
            </div>
          </div>

          <div className="mb-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-4">
              <div className="flex items-center gap-2 text-cyan-300">
                <Handshake className="h-4 w-4" />
                <span className="text-xs font-extrabold uppercase tracking-[0.12em]">Total partenaires</span>
              </div>
              <div className="mt-2 text-2xl font-black text-white">{partners.length}</div>
            </div>
            <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-4">
              <div className="flex items-center gap-2 text-green-300">
                <Globe className="h-4 w-4" />
                <span className="text-xs font-extrabold uppercase tracking-[0.12em]">Website renseigné</span>
              </div>
              <div className="mt-2 text-2xl font-black text-white">{withWebsite}</div>
            </div>
            <div className="rounded-2xl border border-orange-500/30 bg-orange-500/10 p-4">
              <div className="flex items-center gap-2 text-orange-300">
                <ImageIcon className="h-4 w-4" />
                <span className="text-xs font-extrabold uppercase tracking-[0.12em]">Logo renseigné</span>
              </div>
              <div className="mt-2 text-2xl font-black text-white">{withLogo}</div>
            </div>
          </div>

          {error ? (
            <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          ) : null}

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-t-surface/80">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-black/40 text-t-text-sub">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Nom</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Logo</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Website</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-t-text-sub">
                        Chargement...
                      </td>
                    </tr>
                  ) : null}

                  {!loading && !filteredPartners.length ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-t-muted">
                        Aucun partenaire trouvé.
                      </td>
                    </tr>
                  ) : null}

                  {!loading &&
                    filteredPartners.map((partner) => {
                      const logoUrl = String(partner?.logo_url || "").trim();
                      const href = toHref(partner?.website_url);
                      return (
                        <tr key={partner.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                          <td className="px-4 py-3 text-t-text font-medium">{partner?.name || `#${partner.id}`}</td>
                          <td className="px-4 py-3 text-t-text-sub">
                            {logoUrl ? (
                              <img
                                src={logoUrl}
                                alt={partner?.name || "logo"}
                                className="h-10 w-20 rounded border border-white/10 bg-black/40 object-contain p-1"
                                loading="lazy"
                              />
                            ) : (
                              "-"
                            )}
                          </td>
                          <td className="px-4 py-3 text-t-text-sub">
                            {href ? (
                              <a
                                href={href}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex max-w-55 items-center text-cyan-300 hover:text-cyan-200"
                              >
                                <span className="truncate">{partner?.website_url}</span>
                              </a>
                            ) : (
                              "-"
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openEditModal(partner)}
                                className="rounded bg-indigo-500/20 p-2 text-indigo-300 hover:bg-indigo-500/40 transition-colors"
                                title="Modifier"
                              >
                                <Edit2 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(partner.id)}
                                className="rounded bg-red-500/20 p-2 text-red-300 hover:bg-red-500/40 transition-colors"
                                title="Supprimer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Modal */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-t-surface p-6 shadow-2xl">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">
                  {editingPartner ? t("Modifier Partenaire") : t("Ajouter Partenaire")}
                </h2>
                <button onClick={closeModal} className="text-t-muted hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-t-text-sub">
                    Nom *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded bg-black/20 p-3 text-white outline-none ring-1 ring-white/10 focus:ring-cyan-500"
                    placeholder="Nom du partenaire"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-t-text-sub">
                    Logo URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={formData.logo_url}
                    onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
                    className="w-full rounded bg-black/20 p-3 text-white outline-none ring-1 ring-white/10 focus:ring-cyan-500"
                    placeholder="https://example.com/logo.png"
                  />
                  {formData.logo_url && (
                    <div className="mt-2 flex justify-center rounded bg-white/5 p-2">
                      <img src={formData.logo_url} alt="Preview" className="h-12 object-contain" onError={(e) => e.target.style.display='none'} />
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-t-text-sub">
                    Site Web URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={formData.website_url}
                    onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                    className="w-full rounded bg-black/20 p-3 text-white outline-none ring-1 ring-white/10 focus:ring-cyan-500"
                    placeholder="https://example.com"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded px-4 py-2 font-medium text-t-muted hover:bg-white/5 hover:text-white transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded bg-cyan-600 px-6 py-2 font-bold text-white transition-colors hover:bg-cyan-500 disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {saving ? "Enregistrement..." : "Enregistrer"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
