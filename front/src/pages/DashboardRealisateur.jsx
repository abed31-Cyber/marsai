import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";

const normalizeStatus = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const SELECTED_STATUSES = new Set(["selected", "selectionne", "selectionnee"]);
const REFUSED_STATUSES = new Set(["rejected", "refused", "refuse", "refusee"]);

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

export default function DashboardRealisateur() {
  const [films, setFilms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const storedUserId =
    typeof window !== "undefined" ? localStorage.getItem("marsai_user_id") : null;
  const userId =
    new URLSearchParams(window.location.search).get("user_id") || storedUserId;

  const fetchFilms = async () => {
    if (!userId) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/films/user/${encodeURIComponent(userId)}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      setFilms(payload || []);
    } catch (err) {
      setError(err.message || "Erreur lors du chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilms();
  }, [userId]);

  const handleDelete = async (filmId) => {
    if (!filmId) return;
    if (!confirm("Supprimer ce film ?")) return;
    setError("");
    try {
      const response = await fetch(`/api/films/${filmId}`, {
        method: "DELETE",
        headers: { "x-user-id": userId || "" },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setFilms((prev) => prev.filter((film) => film.id !== filmId));
    } catch (err) {
      setError(err.message || "Erreur lors de la suppression");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("marsai_user_id");
    localStorage.removeItem("marsai_user_role");
    navigate("/login");
  };

  const latestUpdate = useMemo(() => {
    if (!films.length) return null;
    return films.reduce((latest, film) => {
      const value = film.updated_at || film.created_at;
      if (!value) return latest;
      if (!latest) return value;
      return new Date(value) > new Date(latest) ? value : latest;
    }, null);
  }, [films]);

  return (
    <div className="min-h-screen bg-white text-[#1E1E1E]">
      <section className="flex w-full items-center justify-center border-b border-[#D8D8D8] bg-white px-6 py-4">
        <div className="flex w-full max-w-[1160px] items-center justify-between">
          <div className="text-sm font-bold uppercase tracking-[0.21em] text-[#94A3B8]">
            espace realisateur / tableau de bord
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <div className="text-lg font-extrabold uppercase tracking-[-0.04em] text-black">
                REALISATEUR
              </div>
              <div className="text-xs font-bold uppercase text-[#FF5845]">
                realisateur
              </div>
            </div>
            <div className="h-10 w-10 rounded-lg bg-[#E2E8F0]" />
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-slate-300 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-500 hover:border-slate-400 hover:text-slate-600"
            >
              Deconnexion
            </button>
          </div>
        </div>
      </section>

      <section className="flex w-full justify-center bg-[#EFF0F4] px-6 py-12">
        <div className="flex w-full max-w-[1160px] flex-col gap-10">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-[24px] border border-[#D5DAE1] bg-white px-8 py-8 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-[10px] bg-[#F1F5F9]" />
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#64748B]">
                  Films
                </div>
              </div>
              <div className="mt-10">
                <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                  Total soumissions
                </div>
                <div className="mt-3 text-3xl font-extrabold text-[#1E1E1E]">
                  {films.length}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate(`/FilmForm?user_id=${encodeURIComponent(userId || "")}`)
              }
              className="rounded-[24px] bg-[#246BAD] px-8 py-8 text-left text-white shadow-[0_4px_10px_rgba(0,0,0,0.05)]"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-[10px] bg-[#5589BD]" />
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#CCCCCC]">
                  Action
                </div>
              </div>
              <div className="mt-10">
                <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#CCCCCC]">
                  Nouveau projet
                </div>
                <div className="mt-3 text-3xl font-extrabold uppercase text-white">
                  Soumettre un film
                </div>
              </div>
            </button>

            <div className="rounded-[24px] border border-[#D5DAE1] bg-white px-8 py-8 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-[10px] bg-[#FFF7F6]" />
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#64748B]">
                  Statut
                </div>
              </div>
              <div className="mt-10">
                <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                  Derniere mise a jour
                </div>
                <div className="mt-3 text-3xl font-extrabold uppercase text-[#1E1E1E]">
                  {formatDate(latestUpdate)}
                </div>
              </div>
            </div>
          </div>

          <section className="rounded-[24px] border border-[#D5DAE1] bg-white px-10 py-10 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-lg font-extrabold uppercase tracking-[0.16em] text-[#282828]">
                Mes projets en competition
              </h2>
              <div className="rounded-[16px] bg-[#F2F2F2] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#64748B]">
                Les projets valides ne peuvent plus etre modifies.
              </div>
            </div>

            {loading ? (
              <div className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#94A3B8]">
                Chargement...
              </div>
            ) : null}

            {error ? (
              <div className="mt-6 rounded-2xl border border-[#FECACA] bg-[#FEE2E2] px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#B91C1C]">
                {error}
              </div>
            ) : null}

            <div className="mt-8 space-y-6">
              {!films.length && !loading ? (
                <div className="rounded-2xl border border-dashed border-[#D5DAE1] px-5 py-6 text-sm text-[#94A3B8]">
                  Aucun film soumis pour le moment.
                </div>
              ) : null}

              {films.map((film) => {
                const status = normalizeStatus(film.selection_status);
                const isSelected = SELECTED_STATUSES.has(status);
                const isRefused = REFUSED_STATUSES.has(status);
                const isFinal = isSelected || isRefused;
                const badgeTone = isSelected
                  ? "bg-[#EBFDF5] text-[#069668] border-[#D3F9E8]"
                  : isRefused
                  ? "bg-[#FFF1F2] text-[#E11D47] border-[#FFC8CE]"
                  : "bg-[#FFFBEB] text-[#D97707] border-[#FEF3C7]";
                const badgeLabel = isSelected
                  ? "valide"
                  : isRefused
                  ? "rejete"
                  : "en attente";

                const tools = String(film.ai_tool_name || "")
                  .split(",")
                  .map((tool) => tool.trim())
                  .filter(Boolean);

                return (
                  <div
                    key={film.id}
                    className="flex flex-wrap items-center justify-between gap-6 rounded-[24px] bg-white px-6 py-5 shadow-[0_4px_10px_rgba(0,0,0,0.05)]"
                  >
                    <div className="flex flex-wrap items-center gap-8">
                      <div className="h-[150px] w-[253px] overflow-hidden rounded-[20px] bg-[#E2E8F0]">
                        {film.poster_url ? (
                          <img
                            src={film.poster_url}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="space-y-3">
                        <div className="text-2xl font-extrabold uppercase text-black">
                          {film.title || "Film sans titre"}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {tools.length ? (
                            tools.map((tool) => (
                              <span
                                key={tool}
                                className="rounded-full bg-[#F2F2F2] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#64748B]"
                              >
                                {tool}
                              </span>
                            ))
                          ) : (
                            <span className="rounded-full bg-[#F2F2F2] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#64748B]">
                              sans outils
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-extrabold uppercase tracking-[0.05em] text-[#64748B]">
                          Soumis le {formatDate(film.created_at)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span
                        className={`rounded-full border px-5 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] ${badgeTone}`}
                      >
                        {badgeLabel}
                      </span>
                      <div className="flex flex-col gap-2">
                        <Link
                          to={`/FilmForm?film_id=${film.id}&user_id=${encodeURIComponent(
                            userId || ""
                          )}`}
                          className={`rounded-full border px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] ${
                            isFinal
                              ? "border-[#D5DAE1] text-[#94A3B8]"
                              : "border-[#246BAD] text-[#246BAD]"
                          }`}
                          onClick={(event) => {
                            if (isFinal) event.preventDefault();
                          }}
                        >
                          Modifier
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(film.id)}
                          disabled={isFinal}
                          className={`rounded-full border px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] ${
                            isFinal
                              ? "border-[#D5DAE1] text-[#94A3B8]"
                              : "border-[#FECACA] bg-[#FEE2E2] text-[#B91C1C]"
                          }`}
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
