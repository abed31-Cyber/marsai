import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router";

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", path: "/admin/dashboard" },
  { key: "films", label: "Gestion Films", path: "/admin/films" },
  { key: "jury", label: "Jury", path: "/admin/jury" },
  { key: "results", label: "Resultats & Classement", path: "/admin/results" },
  { key: "events", label: "Evenements", path: "/admin/events" },
  { key: "settings", label: "Configuration", path: "/admin/settings" },
];

const DEFAULT_MEMBER_COLOR = "#CBD5E1";
const COMPLETED_COLOR = "#21C55E";

const toInitial = (value) => {
  if (!value) return "A";
  return String(value).trim().charAt(0).toUpperCase();
};

const toDisplayName = (user) => {
  if (!user) return "Membre";
  if (user.fullname) return user.fullname;
  if (user.name) return user.name;
  if (user.email) return user.email.split("@")[0];
  return `Membre ${user.id ?? ""}`.trim();
};

const ProgressBar = ({ percent, tone }) => (
  <div className="h-3 w-full rounded-full bg-[#F2F3F5]">
    <div
      className="h-3 rounded-full"
      style={{
        width: `${Math.min(percent, 100)}%`,
        background: tone || "#246BAD",
      }}
    />
  </div>
);

export default function AdminJuryDistribution() {
  const location = useLocation();
  const [members, setMembers] = useState([]);
  const [films, setFilms] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [manualMember, setManualMember] = useState("");
  const [manualFilmIds, setManualFilmIds] = useState("");
  const [manualCount, setManualCount] = useState("10");

  const totalFilms = films.length;

  const assignedFilmIds = useMemo(() => {
    const ids = new Set();
    assignments.forEach((item) => {
      if (item?.film_id != null) ids.add(item.film_id);
    });
    return ids;
  }, [assignments]);

  const unassignedFilms = useMemo(() => {
    if (!films.length) return [];
    return films
      .map((film) => film.id)
      .filter((id) => !assignedFilmIds.has(id));
  }, [films, assignedFilmIds]);

  const membersWithStats = useMemo(() => {
    return members.map((member) => {
      const assignedCount = assignments.filter(
        (item) => item.committee_member_id === member.id
      ).length;
      const total = totalFilms || 0;
      const percent = total ? Math.round((assignedCount / total) * 100) : 0;
      return {
        id: member.id,
        name: toDisplayName(member),
        email: member.email,
        initial: toInitial(toDisplayName(member)),
        activity: assignedCount === total && total > 0 ? "Termine" : "il y a 2h",
        assigned: assignedCount,
        total,
        percent,
        color: assignedCount === total && total > 0 ? COMPLETED_COLOR : DEFAULT_MEMBER_COLOR,
      };
    });
  }, [members, assignments, totalFilms]);

  const totalAssigned = useMemo(() => {
    return assignments.length;
  }, [assignments]);

  const totalCapacity = useMemo(() => {
    return membersWithStats.length * totalFilms;
  }, [membersWithStats.length, totalFilms]);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const [usersRes, filmsRes, assignmentsRes] = await Promise.all([
        fetch("/api/users"),
        fetch("/api/films"),
        fetch("/api/admin/committee-assignments", {
          headers: { "x-user-id": "1" },
        }),
      ]);

      if (!usersRes.ok) throw new Error(`HTTP ${usersRes.status}`);
      if (!filmsRes.ok) throw new Error(`HTTP ${filmsRes.status}`);
      if (!assignmentsRes.ok) throw new Error(`HTTP ${assignmentsRes.status}`);

      const users = await usersRes.json();
      const filmsData = await filmsRes.json();
      const assignmentsData = await assignmentsRes.json();

      const committeeMembers = (users || []).filter((user) => user.role === "comite");
      setMembers(committeeMembers);
      setFilms(filmsData || []);
      setAssignments(assignmentsData?.assignments || []);
      if (committeeMembers.length && !manualMember) {
        setManualMember(committeeMembers[0].id);
      }
    } catch (err) {
      setError(err.message || "Erreur lors du chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAutoAssign = async () => {
    if (!members.length) {
      setError("Aucun membre du comite disponible.");
      return;
    }
    if (!unassignedFilms.length) {
      setError("Aucun film disponible pour attribution.");
      return;
    }
    setActionLoading(true);
    setError("");
    setMessage("");
    try {
      const filmIds = unassignedFilms;
      const response = await fetch("/api/admin/committee-assignments/auto", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": "1",
        },
        body: JSON.stringify({
          committee_member_ids: members.map((member) => member.id),
          film_ids: filmIds,
        }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      setMessage(
        `Attribution automatique: ${payload?.total?.created ?? 0} films assignes.`
      );
      await fetchData();
    } catch (err) {
      setError(err.message || "Erreur attribution automatique");
    } finally {
      setActionLoading(false);
    }
  };

  const parseManualIds = () => {
    if (!manualFilmIds.trim()) return [];
    return manualFilmIds
      .split(",")
      .map((value) => Number(value.trim()))
      .filter((value) => Number.isFinite(value));
  };

  const handleManualAssign = async () => {
    if (!manualMember) {
      setError("Choisis un membre du comite.");
      return;
    }
    setActionLoading(true);
    setError("");
    setMessage("");
    try {
      let filmIds = parseManualIds();
      if (!filmIds.length) {
        const count = Number(manualCount);
        if (!Number.isFinite(count) || count <= 0) {
          throw new Error("Nombre de films invalide.");
        }
        filmIds = unassignedFilms.slice(0, count);
      }

      if (!filmIds.length) {
        throw new Error("Aucun film disponible pour attribution.");
      }

      const response = await fetch("/api/admin/committee-assignments/manual", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": "1",
        },
        body: JSON.stringify({
          committee_member_id: Number(manualMember),
          film_ids: filmIds,
        }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      setMessage(
        `Attribution manuelle: ${payload?.total?.created ?? 0} films assignes.`
      );
      await fetchData();
    } catch (err) {
      setError(err.message || "Erreur attribution manuelle");
    } finally {
      setActionLoading(false);
    }
  };

  const handleResetManual = () => {
    setManualFilmIds("");
    setManualCount("10");
    setMessage("");
    setError("");
  };

  return (
    <div className="min-h-screen w-full bg-white text-[#1E1E1E]">
      <div className="flex min-h-screen w-full bg-[#EFF0F4]">
        <aside className="flex w-[400px] flex-col gap-6 border-r border-[#D1D1D1] bg-[#282828] px-9 py-9 text-white">
          <div className="inline-flex items-center justify-center rounded-xl bg-[#246BAD] px-5 py-3 text-sm font-extrabold uppercase tracking-[0.12em]">
            MARS.A.I
          </div>

          <nav className="mt-6 flex flex-col gap-4">
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.path;
              return (
              <Link
                key={item.key}
                to={item.path}
                className={`flex items-center gap-5 rounded-[20px] px-7 py-5 text-left text-xs font-extrabold uppercase tracking-[0.2em] transition ${
                  isActive
                    ? "bg-[#246BAD] text-white"
                    : "text-[#64748B] hover:bg-white/5"
                }`}
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-[10px] ${
                    isActive ? "bg-white/20" : "bg-white/10"
                  }`}
                >
                  <span className="h-4 w-4 rounded-[4px] border border-white/60" />
                </span>
                {item.label}
              </Link>
            );})}
          </nav>
        </aside>

        <main className="flex-1 bg-[#F2F3F5] px-8 py-10">
          <div className="mx-auto flex w-full max-w-[800px] flex-col gap-10">
            <header className="flex flex-wrap items-start justify-between gap-6">
              <div className="text-center">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#94A3B8]">
                  Back-office officiel
                </p>
              </div>
              <div className="flex items-start gap-4">
                <div className="text-center">
                  <div className="text-sm font-extrabold uppercase tracking-[0.06em] text-[#282828]">
                    Administrateur
                  </div>
                  <div className="text-sm font-extrabold text-[#246BAD]">
                    admin@email.com
                  </div>
                </div>
                <div className="h-10 w-10 rounded-lg bg-white shadow-sm" />
              </div>
            </header>

            <section className="space-y-4">
              <div className="flex items-center gap-4 text-[#FF5845]">
                <span className="h-2 w-2 rounded-full bg-[#FF5845]" />
                <p className="text-sm font-bold uppercase tracking-[0.24em]">
                  Admin Management
                </p>
              </div>
              <h1 className="text-5xl font-extrabold uppercase text-[#282828]">
                Distribution & Jury
              </h1>
              <p className="max-w-2xl text-lg text-[#626262]">
                Gere les lots de visionnage pour chaque membre du comite.
              </p>
            </section>

            <section className="space-y-6">
              {membersWithStats.map((member) => {
                return (
                  <div
                    key={member.id}
                    className="flex flex-wrap items-center justify-between gap-6 rounded-[24px] bg-white px-5 py-6 shadow-[0_4px_10px_rgba(0,0,0,0.05)]"
                  >
                    <div className="flex items-center gap-6">
                      <div
                        className="flex h-[102px] w-[99px] items-center justify-center rounded-[20px] text-4xl font-extrabold uppercase text-white"
                        style={{ background: member.color }}
                      >
                        {member.initial}
                      </div>
                      <div className="space-y-2">
                        <div className="text-lg font-extrabold uppercase text-black">
                          {member.name}
                        </div>
                        <div className="text-xs font-extrabold uppercase tracking-[0.05em] text-[#64748B]">
                          Activite : {member.activity}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-1 items-center justify-end gap-8">
                      <div className="w-[264px] space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#333333]">
                          <span>{member.percent}%</span>
                          <span className="text-[#8C98A9]">
                            {member.assigned}/{member.total} films
                          </span>
                        </div>
                        <ProgressBar
                          percent={member.percent}
                          tone={member.color === COMPLETED_COLOR ? COMPLETED_COLOR : "#246BAD"}
                        />
                      </div>
                      <div className="flex h-[62px] w-[56px] items-center justify-center rounded-[16px] bg-[#F2F2F2]">
                        <span className="h-6 w-6 rounded-md border border-[#1E1E1E]/30" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </section>

            <section className="grid gap-6">
              <div className="rounded-[24px] border border-[#D5DAE1] bg-[#282828] px-8 py-7 text-white shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10" />
                  <div className="space-y-3">
                    <h2 className="text-3xl font-extrabold uppercase">
                      Distribution automatique
                    </h2>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9DACC2]">
                      L’algorithme repartit les films entre les jures actifs. Chaque film
                      peut etre assigne a plusieurs membres selon les regles.
                    </p>
                  </div>
                </div>
                <div className="mt-6 space-y-3">
                  <button
                    type="button"
                    onClick={handleAutoAssign}
                    disabled={actionLoading || loading}
                    className="flex w-full items-center justify-center rounded-[10px] bg-[#246BAD] px-6 py-2 text-xs font-extrabold uppercase tracking-[0.12em] text-white"
                  >
                    {actionLoading ? "Attribution..." : "Lancer l’attribution"}
                  </button>
                  <a
                    href="#manual-assign"
                    className="flex w-full items-center justify-center rounded-[10px] border border-[#626262] bg-[#282828] px-6 py-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#C4C4C4]"
                  >
                    Mode manuel
                  </a>
                </div>
              </div>

              <div
                id="manual-assign"
                className="rounded-[24px] border border-[#D5DAE1] bg-white px-8 py-7 shadow-[0_4px_10px_rgba(0,0,0,0.05)]"
              >
                <h3 className="text-xl font-extrabold uppercase tracking-[0.16em] text-[#282828]">
                  Attribution manuelle
                </h3>
                <p className="mt-3 text-sm text-[#626262]">
                  Associez un lot de films a un membre specifique du comite.
                </p>

                <div className="mt-6 grid gap-4 md:grid-cols-[1.2fr_1fr]">
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#64748B]">
                      Membre du comite
                    </label>
                    <select
                      value={manualMember}
                      onChange={(event) => setManualMember(event.target.value)}
                      className="w-full rounded-xl border border-[#D5DAE1] bg-[#F8FAFC] px-4 py-3 text-sm font-semibold text-[#282828] focus:outline-none"
                    >
                      {membersWithStats.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#64748B]">
                      Nombre de films
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={manualCount}
                      onChange={(event) => setManualCount(event.target.value)}
                      className="w-full rounded-xl border border-[#D5DAE1] bg-[#F8FAFC] px-4 py-3 text-sm font-semibold text-[#282828] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <label className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#64748B]">
                    Liste de films (IDs, separes par des virgules)
                  </label>
                  <input
                    type="text"
                    value={manualFilmIds}
                    onChange={(event) => setManualFilmIds(event.target.value)}
                    placeholder="ex: 12, 18, 42"
                    className="w-full rounded-xl border border-[#D5DAE1] bg-[#F8FAFC] px-4 py-3 text-sm font-semibold text-[#282828] focus:outline-none"
                  />
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleManualAssign}
                    disabled={actionLoading || loading}
                    className="rounded-[10px] bg-[#246BAD] px-6 py-3 text-xs font-extrabold uppercase tracking-[0.14em] text-white"
                  >
                    {actionLoading ? "Attribution..." : "Associer les films"}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetManual}
                    className="rounded-[10px] border border-[#D5DAE1] px-6 py-3 text-xs font-extrabold uppercase tracking-[0.14em] text-[#64748B]"
                  >
                    Reinitialiser
                  </button>
                </div>

                <div className="mt-6 rounded-[16px] bg-[#F2F3F5] px-5 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#64748B]">
                  Total assigne : {totalAssigned}/{totalCapacity} films
                </div>

                {loading ? (
                  <div className="mt-4 rounded-[16px] bg-[#F2F3F5] px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#64748B]">
                    Chargement des donnees...
                  </div>
                ) : null}
                {error ? (
                  <div className="mt-4 rounded-[16px] bg-red-50 px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-red-600">
                    {error}
                  </div>
                ) : null}
                {message ? (
                  <div className="mt-4 rounded-[16px] bg-emerald-50 px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700">
                    {message}
                  </div>
                ) : null}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
