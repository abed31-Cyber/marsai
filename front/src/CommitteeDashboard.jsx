import { useEffect, useMemo, useState } from "react";

const normalizeStatus = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const NOT_SEEN_STATUSES = new Set([
  "pending",
  "submitted",
  "not seen",
  "non visionnee",
  "a evaluer",
  "a revoir",
]);
const TO_DISCUSS_STATUSES = new Set([
  "to discuss",
  "to_discuss",
  "discussion",
  "discuss",
  "a discuter",
]);
const SELECTED_STATUSES = new Set(["selected", "selectionne", "selectionnee"]);
const REFUSED_STATUSES = new Set(["rejected", "refused", "refuse", "refusee"]);

const getStatusGroup = (film) => {
  const status = normalizeStatus(film?.selection_status ?? film?.status);
  if (TO_DISCUSS_STATUSES.has(status)) return "toDiscuss";
  if (SELECTED_STATUSES.has(status)) return "selected";
  if (REFUSED_STATUSES.has(status)) return "refused";
  if (NOT_SEEN_STATUSES.has(status) || !status) return "notSeen";
  return "notSeen";
};

const groupFilms = (films) =>
  films.reduce(
    (acc, film) => {
      const group = getStatusGroup(film);
      acc[group].push(film);
      return acc;
    },
    { notSeen: [], toDiscuss: [], selected: [], refused: [] }
  );

const NAV_ITEMS = [
  { label: "Dashboard", active: false },
  { label: "Gestion films", active: false },
  { label: "Jury", active: true },
  { label: "Resultats & classement", active: false },
  { label: "Evenements", active: false },
  { label: "Configuration", active: false },
];

const StatusCard = ({ label, subtitle, items, tone }) => {
  const toneStyles = {
    neutral: "border-slate-200",
    warn: "border-amber-200",
    success: "border-emerald-200",
    danger: "border-rose-200",
  };

  return (
    <div className={`rounded-3xl border bg-white p-6 shadow-sm ${toneStyles[tone]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{label}</p>
          <p className="mt-1 text-sm font-semibold text-slate-700">{subtitle}</p>
        </div>
        <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
          {items.length}
        </span>
      </div>
      <div className="mt-4 space-y-2">
        {items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
            Aucun film pour le moment.
          </p>
        ) : (
          items.slice(0, 3).map((film) => (
            <div
              key={film.id ?? film.title}
              className="rounded-2xl border border-slate-100 bg-white px-4 py-3"
            >
              <p className="text-sm font-semibold text-slate-900">
                {film.title || "Film sans titre"}
              </p>
              <p className="text-xs uppercase tracking-[0.1em] text-slate-400">
                {film.selection_status || film.status || "en attente"}
              </p>
            </div>
          ))
        )}
        {items.length > 3 ? (
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
            +{items.length - 3} autres
          </p>
        ) : null}
      </div>
    </div>
  );
};

const JuryCard = ({ initials, name, activity, completedLabel, percent }) => {
  const progress = Number.isFinite(percent) ? Math.max(0, Math.min(100, percent)) : 0;
  const barWidth = `${progress}%`;

  return (
    <div className="flex flex-col gap-6 rounded-3xl bg-white px-5 py-6 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
      <div className="flex flex-col items-center gap-6 lg:flex-row lg:justify-between">
        <div className="flex items-center gap-5">
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-slate-200">
            <span className="text-4xl font-extrabold uppercase tracking-[0.16em] text-white">
              {initials}
            </span>
          </div>
          <div>
            <p className="text-lg font-extrabold uppercase tracking-[0.02em] text-slate-900">
              {name}
            </p>
            <p className="text-sm font-extrabold uppercase tracking-[0.05em] text-slate-500">
              {activity}
            </p>
          </div>
        </div>
        <div className="flex w-full flex-1 flex-col gap-3 lg:max-w-[360px]">
          <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-[0.16em] text-slate-500">
            <span>{progress}%</span>
            <span>{completedLabel}</span>
          </div>
          <div className="h-3 w-full rounded-full bg-slate-100">
            <div
              className="h-3 rounded-full bg-[var(--dash-accent)]"
              style={{ width: barWidth }}
            />
          </div>
        </div>
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          &gt;
        </div>
      </div>
    </div>
  );
};

export default function CommitteeDashboard() {
  const [data, setData] = useState({ counts: null, groups: null, films: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const userId =
    new URLSearchParams(window.location.search).get("user_id") || "2";

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(
          `/api/jury-profiles/dashboard?user_id=${encodeURIComponent(userId)}`
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = await response.json();
        setData(payload);
      } catch (err) {
        setError(err.message || "Erreur inconnue");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [userId]);

  const groups = useMemo(() => {
    if (data?.groups) return data.groups;
    return groupFilms(data?.films || []);
  }, [data]);

  const counts = useMemo(() => {
    const safeCounts = data?.counts || {};
    return {
      notSeen: safeCounts.notSeen ?? groups.notSeen.length,
      toDiscuss: safeCounts.toDiscuss ?? groups.toDiscuss.length,
      selected: safeCounts.selected ?? groups.selected.length,
      refused: safeCounts.refused ?? groups.refused.length,
    };
  }, [data, groups]);

  const total = counts.notSeen + counts.toDiscuss + counts.selected + counts.refused;
  const completed = counts.selected + counts.refused;
  const remaining = counts.notSeen + counts.toDiscuss;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="bg-white">
      <div className="mx-auto w-full max-w-[1280px] bg-white">
        <div className="flex min-h-screen flex-col bg-[var(--dash-slate)] lg:flex-row">
          <aside className="flex w-full flex-col gap-8 border-r border-[var(--dash-border)] bg-[var(--dash-ink)] px-9 py-8 text-white lg:w-[400px]">
            <div className="flex w-full justify-start">
              <div className="flex items-center justify-center rounded-xl bg-[var(--dash-accent)] px-5 py-3">
                <span className="font-['Inter'] text-lg font-extrabold uppercase tracking-[0.08em]">
                  MARS.A.I
                </span>
              </div>
            </div>

            <nav className="mt-6 flex flex-col gap-3">
              {NAV_ITEMS.map((item) => (
                <div
                  key={item.label}
                  className={`flex items-center gap-5 rounded-2xl px-7 py-5 text-xs font-extrabold uppercase tracking-[0.2em] ${
                    item.active
                      ? "bg-[var(--dash-accent)] text-white"
                      : "text-slate-400"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                      item.active ? "bg-white/20" : "bg-white/10"
                    }`}
                  >
                    <span className="h-3 w-3 rounded-[4px] border border-white/60" />
                  </span>
                  {item.label}
                </div>
              ))}
            </nav>
          </aside>

          <main className="flex flex-1 justify-center bg-[var(--dash-panel)] px-4 py-8">
            <div className="flex w-full max-w-[800px] flex-col gap-10">
              <header className="flex flex-col items-center gap-6 md:flex-row md:items-start md:justify-between">
                <div className="flex-1 text-center md:text-left">
                  <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-slate-400">
                    Back-office officiel
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-extrabold uppercase tracking-[0.06em] text-slate-900">
                      Administrateur
                    </p>
                    <p className="text-sm font-extrabold text-[var(--dash-accent)]">
                      admin@email.com
                    </p>
                  </div>
                  <div className="h-10 w-10 rounded-lg bg-slate-300" />
                </div>
              </header>

              <section className="flex flex-col gap-6">
                <div className="flex items-center gap-4 text-base font-bold uppercase tracking-[0.24em] text-[var(--dash-warn)]">
                  <span className="inline-block h-2 w-2 rounded-full bg-[var(--dash-warn)]" />
                  Admin management
                </div>
                <div>
                  <h1 className="text-4xl font-extrabold uppercase text-slate-900 md:text-5xl">
                    Distribution & Jury
                  </h1>
                  <p className="mt-4 text-lg text-slate-600">
                    Suivi des films restants a evaluer pour votre lot.
                  </p>
                </div>
              </section>

              <section className="space-y-6">
                <JuryCard
                  initials="J"
                  name={`Jury ${userId}`}
                  activity={remaining === 0 ? "Activite : termine" : "Activite : en cours"}
                  completedLabel={`${completed}/${total || 0} films`}
                  percent={progress}
                />
              </section>

              <section className="grid gap-6 lg:grid-cols-2">
                <StatusCard
                  label="Non visionnee"
                  subtitle="A evaluer"
                  items={groups.notSeen}
                  tone="neutral"
                />
                <StatusCard
                  label="A discuter"
                  subtitle="Revoir ensemble"
                  items={groups.toDiscuss}
                  tone="warn"
                />
                <StatusCard
                  label="Selectionne"
                  subtitle="Decision finale"
                  items={groups.selected}
                  tone="success"
                />
                <StatusCard
                  label="Refusee"
                  subtitle="Decision finale"
                  items={groups.refused}
                  tone="danger"
                />
              </section>

              <section className="rounded-3xl border border-slate-200 bg-[var(--dash-ink)] p-8 text-white shadow-[0_4px_10px_rgba(0,0,0,0.08)]">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--dash-accent)]">
                    <span className="h-4 w-4 rounded-sm bg-white/80" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-extrabold uppercase">
                      Charge de travail
                    </h2>
                    <p className="mt-2 text-xs uppercase tracking-[0.16em] text-slate-300">
                      {remaining} films a evaluer sur {total || 0} assignes
                    </p>
                  </div>
                </div>
                <div className="mt-6 text-sm text-slate-300">
                  {loading
                    ? "Chargement des statistiques..."
                    : error
                    ? `Erreur API : ${error}`
                    : "Les decisions prises retirent automatiquement les films de la liste a evaluer."}
                </div>
                <div className="mt-6 flex flex-col gap-3">
                  <button
                    className="rounded-xl bg-[var(--dash-accent)] px-6 py-3 text-xs font-extrabold uppercase tracking-[0.04em] text-white"
                    type="button"
                  >
                    Lancer l attribution
                  </button>
                  <button
                    className="rounded-xl border border-slate-500 bg-transparent px-6 py-3 text-xs font-extrabold uppercase tracking-[0.04em] text-slate-300"
                    type="button"
                  >
                    Mode manuel
                  </button>
                </div>
              </section>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
