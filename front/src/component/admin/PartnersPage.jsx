import React, { useEffect, useMemo, useState } from "react";
import { Globe, Handshake, Image as ImageIcon, Search } from "lucide-react";
import AdminLayout from "./AdminLayout";
import { t } from "@i18n";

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
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const loadPartners = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/partners");
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = await response.json();
        setPartners(Array.isArray(payload) ? payload : []);
      } catch (err) {
        setError(err.message || "Impossible de charger les partenaires.");
      } finally {
        setLoading(false);
      }
    };

    loadPartners();
  }, []);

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
      <div className="min-h-screen bg-[#050505] text-slate-200 selection:bg-cyan-500/30">
        <div className="mx-auto max-w-[1600px] px-6 pb-10 pt-8 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded border border-cyan-500/20 bg-cyan-500/10 p-2 shadow-[0_0_15px_rgba(0,242,255,0.3)]">
                <Handshake className="h-6 w-6 text-[#00f2ff]" strokeWidth={2} />
              </div>
              <div>
                <h1 className="text-3xl font-black uppercase tracking-widest text-white lg:text-4xl">
                  {t("Partenaires")}
                </h1>
                <p className="font-mono text-xs text-slate-500">
                  {filteredPartners.length} / {partners.length}
                </p>
              </div>
            </div>

            <label className="flex min-w-[280px] items-center gap-2 rounded-xl border border-white/10 bg-[#09090b]/80 px-3 py-2">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher nom, website, prix..."
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
              />
            </label>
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
                <span className="text-xs font-extrabold uppercase tracking-[0.12em]">Website renseigne</span>
              </div>
              <div className="mt-2 text-2xl font-black text-white">{withWebsite}</div>
            </div>
            <div className="rounded-2xl border border-orange-500/30 bg-orange-500/10 p-4">
              <div className="flex items-center gap-2 text-orange-300">
                <ImageIcon className="h-4 w-4" />
                <span className="text-xs font-extrabold uppercase tracking-[0.12em]">Logo renseigne</span>
              </div>
              <div className="mt-2 text-2xl font-black text-white">{withLogo}</div>
            </div>
          </div>

          {error ? (
            <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          ) : null}

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#09090b]/80">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-black/40 text-slate-300">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Nom</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Logo</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Website</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Prix ID</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Date ajout</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                        Chargement...
                      </td>
                    </tr>
                  ) : null}

                  {!loading && !filteredPartners.length ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                        Aucun partenaire.
                      </td>
                    </tr>
                  ) : null}

                  {!loading &&
                    filteredPartners.map((partner) => {
                      const logoUrl = String(partner?.logo_url || "").trim();
                      const href = toHref(partner?.website_url);
                      return (
                        <tr key={partner.id} className="border-t border-white/5">
                          <td className="px-4 py-3 text-slate-100">{partner?.name || `#${partner.id}`}</td>
                          <td className="px-4 py-3 text-slate-300">
                            {logoUrl ? (
                              <img
                                src={logoUrl}
                                alt={partner?.name || "partner-logo"}
                                className="h-10 w-20 rounded border border-white/10 bg-black/40 object-contain p-1"
                                loading="lazy"
                              />
                            ) : (
                              "-"
                            )}
                          </td>
                          <td className="px-4 py-3 text-slate-300">
                            {href ? (
                              <a
                                href={href}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex max-w-[220px] items-center text-cyan-300 hover:text-cyan-200"
                              >
                                <span className="truncate">{partner?.website_url}</span>
                              </a>
                            ) : (
                              "-"
                            )}
                          </td>
                          <td className="px-4 py-3 text-slate-300">{partner?.prices_id ?? "-"}</td>
                          <td className="px-4 py-3 text-slate-400">{formatDate(partner?.created_at)}</td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
