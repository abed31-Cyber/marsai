import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";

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

  return (
    <div className="min-h-screen bg-[#EFF0F4] px-6 py-10 text-[#1E1E1E]">
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8">
        <header className="flex items-center justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#FF5845]">
              espace realisateur
            </p>
            <h1 className="mt-2 text-3xl font-extrabold uppercase text-[#282828]">
              Dashboard realisateur
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-slate-300 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-500 hover:border-slate-400 hover:text-slate-600"
            >
              Deconnexion
            </button>
            <Link
              to={`/FilmForm?user_id=${encodeURIComponent(userId || "")}`}
              className="rounded-full bg-[#246BAD] px-5 py-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-white"
            >
              Soumettre un film
            </Link>
          </div>
        </header>

        <section className="rounded-[24px] border border-[#D5DAE1] bg-white px-6 py-6 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold uppercase tracking-[0.14em] text-[#282828]">
              Mes films
            </h2>
            {loading ? (
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#94A3B8]">
                Chargement...
              </span>
            ) : null}
          </div>

          {error ? (
            <div className="mt-4 rounded-2xl border border-[#FECACA] bg-[#FEE2E2] px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#B91C1C]">
              {error}
            </div>
          ) : null}

          <div className="mt-6 space-y-4">
            {!films.length && !loading ? (
              <div className="rounded-2xl border border-dashed border-[#D5DAE1] px-5 py-6 text-sm text-[#94A3B8]">
                Aucun film soumis pour le moment.
              </div>
            ) : null}

            {films.map((film) => (
              <div
                key={film.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D5DAE1] bg-[#F8FAFC] px-5 py-4"
              >
                <div>
                  <div className="text-sm font-extrabold uppercase tracking-[0.06em] text-[#282828]">
                    {film.title || "Film sans titre"}
                  </div>
                  <div className="mt-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                    Statut : {film.selection_status || "—"}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/FilmForm?film_id=${film.id}&user_id=${encodeURIComponent(
                      userId || ""
                    )}`}
                    className="rounded-full border border-[#246BAD] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#246BAD]"
                  >
                    Modifier
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(film.id)}
                    className="rounded-full border border-[#FECACA] bg-[#FEE2E2] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#B91C1C]"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
