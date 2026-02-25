import React, { useEffect, useMemo, useState } from "react";
import { Film, Search } from "lucide-react";
import AdminLayout from "./AdminLayout";
import { t } from "@i18n";

const normalize = (value) => String(value ?? "").trim().toLowerCase();

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("fr-FR");
};

export default function FilmsPage() {
  const [films, setFilms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const loadFilms = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/films");
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const payload = await response.json();
        setFilms(Array.isArray(payload) ? payload : []);
      } catch (err) {
        setError(err.message || "Impossible de charger les films.");
      } finally {
        setLoading(false);
      }
    };

    loadFilms();
  }, []);

  const filteredFilms = useMemo(() => {
    const needle = normalize(query);

    const sorted = [...films].sort((a, b) => {
      const da = new Date(a?.created_at || 0).getTime() || 0;
      const db = new Date(b?.created_at || 0).getTime() || 0;
      return db - da;
    });

    if (!needle) return sorted;

    return sorted.filter((film) => {
      const haystack = [
        film?.title,
        film?.director_first_name,
        film?.director_last_name,
        film?.director_email,
        film?.country,
        film?.selection_status,
      ]
        .map((item) => normalize(item))
        .join(" ");
      return haystack.includes(needle);
    });
  }, [films, query]);

  return (
    <AdminLayout>
      <div className="min-h-screen bg-[#050505] text-slate-200 selection:bg-cyan-500/30">
        <div className="mx-auto max-w-[1600px] px-6 pb-10 pt-8 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded bg-cyan-500/10 p-2 shadow-[0_0_15px_rgba(0,242,255,0.3)] border border-cyan-500/20">
                <Film className="h-6 w-6 text-[#00f2ff]" strokeWidth={2} />
              </div>
              <div>
                <h1 className="text-3xl font-black uppercase tracking-widest text-white lg:text-4xl">
                  {t("Films soumis")}
                </h1>
                <p className="font-mono text-xs text-slate-500">
                  {filteredFilms.length} / {films.length}
                </p>
              </div>
            </div>

            <label className="flex min-w-[280px] items-center gap-2 rounded-xl border border-white/10 bg-[#09090b]/80 px-3 py-2">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher un film, realisateur, pays..."
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
              />
            </label>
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
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Film</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Realisateur</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Pays</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Statut</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Date soumission</th>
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

                  {!loading && !filteredFilms.length ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                        Aucun film soumis.
                      </td>
                    </tr>
                  ) : null}

                  {!loading &&
                    filteredFilms.map((film) => {
                      const director = [film?.director_first_name, film?.director_last_name]
                        .map((item) => String(item || "").trim())
                        .filter(Boolean)
                        .join(" ");
                      return (
                        <tr key={film.id} className="border-t border-white/5">
                          <td className="px-4 py-3 text-slate-100">{film?.title || `#${film.id}`}</td>
                          <td className="px-4 py-3 text-slate-300">{director || "-"}</td>
                          <td className="px-4 py-3 text-slate-300">{film?.country || "-"}</td>
                          <td className="px-4 py-3 text-slate-300">{film?.selection_status || "SUBMITTED"}</td>
                          <td className="px-4 py-3 text-slate-400">{formatDate(film?.created_at)}</td>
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
