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
  const adminUserId =
    typeof window !== "undefined" ? String(localStorage.getItem("marsai_user_id") || "") : "";
  const [films, setFilms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [deletingFilmId, setDeletingFilmId] = useState(null);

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

  const handleDeleteFilm = async (film) => {
    const filmId = Number(film?.id);
    if (!Number.isFinite(filmId) || filmId <= 0) return;
    if (!adminUserId) {
      setError("Session admin introuvable. Reconnectez-vous.");
      return;
    }

    const label = film?.title ? `"${film.title}"` : `#${filmId}`;
    if (!window.confirm(`Supprimer définitivement le film ${label} ?`)) {
      return;
    }

    setDeletingFilmId(filmId);
    setError("");
    try {
      const response = await fetch(`/api/films/${filmId}`, {
        method: "DELETE",
        headers: { "x-user-id": adminUserId },
      });

      if (!response.ok) {
        let message = `HTTP ${response.status}`;
        try {
          const payload = await response.json();
          message = payload?.message || payload?.error || message;
        } catch {
          // no-op
        }
        throw new Error(message);
      }

      setFilms((prev) => prev.filter((item) => Number(item?.id) !== filmId));
    } catch (err) {
      setError(err.message || "Suppression impossible.");
    } finally {
      setDeletingFilmId(null);
    }
  };

  return (
    <AdminLayout>
      <div className="min-h-screen bg-t-bg-deep text-t-text selection:bg-cyan-500/30">
        <div className="mx-auto max-w-[1600px] px-6 pb-10 pt-8 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded bg-cyan-500/10 p-2 shadow-[0_0_15px_rgba(0,242,255,0.3)] border border-cyan-500/20">
                <Film className="h-6 w-6 text-t-primary" strokeWidth={2} />
              </div>
              <div>
                <h1 className="text-3xl font-black uppercase tracking-widest text-white lg:text-4xl">
                  {t("Films soumis")}
                </h1>
                <p className="font-mono text-xs text-t-muted">
                  {filteredFilms.length} / {films.length}
                </p>
              </div>
            </div>

            <label className="flex min-w-[280px] items-center gap-2 rounded-xl border border-white/10 bg-t-surface/80 px-3 py-2">
              <Search className="h-4 w-4 text-t-text-sub" />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher un film, realisateur, pays..."
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-t-muted"
              />
            </label>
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
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Film</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Realisateur</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Pays</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Statut</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Date soumission</th>
                    <th className="px-4 py-3 text-right text-xs uppercase tracking-[0.12em]">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-t-text-sub">
                        Chargement...
                      </td>
                    </tr>
                  ) : null}

                  {!loading && !filteredFilms.length ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-t-muted">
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
                      const deleting = deletingFilmId === Number(film?.id);
                      return (
                        <tr key={film.id} className="border-t border-white/5">
                          <td className="px-4 py-3 text-t-text">{film?.title || `#${film.id}`}</td>
                          <td className="px-4 py-3 text-t-text-sub">{director || "-"}</td>
                          <td className="px-4 py-3 text-t-text-sub">{film?.country || "-"}</td>
                          <td className="px-4 py-3 text-t-text-sub">{film?.selection_status || "SUBMITTED"}</td>
                          <td className="px-4 py-3 text-t-text-sub">{formatDate(film?.created_at)}</td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteFilm(film)}
                              disabled={deleting}
                              className="rounded-lg bg-red-500/20 px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-red-200 transition hover:bg-red-500/30 disabled:opacity-50"
                            >
                              {deleting ? t("Suppression...") : t("Supprimer")}
                            </button>
                          </td>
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
