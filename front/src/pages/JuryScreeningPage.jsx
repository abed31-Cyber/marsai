import { useMemo, useState } from "react";

/**
 * JuryScreeningPage — Tailwind only
 * Reproduction front (UI) de la maquette fournie.
 * - Aucun CSS custom requis
 * - Données mockées (à brancher sur ton back plus tard)
 */
export default function JuryScreeningPage() {
  const [activeTab, setActiveTab] = useState("A_VOIR"); // A_VOIR | NOTES | TOUS
  const [selectedId, setSelectedId] = useState("f1");
  const [score, setScore] = useState(0);

  const films = useMemo(
    () => [
      {
        id: "f1",
        title: "SYNTHETICA : L’AUBE",
        author: "LIAM WILSON",
        country: "CANADA",
        thumb:
          "https://images.unsplash.com/photo-1529421306624-4f0c9b7b6222?auto=format&fit=crop&w=400&q=70",
        highlight: true,
      },
      ...Array.from({ length: 7 }, (_, i) => ({
        id: `f${i + 2}`,
        title: "SYNTHETICA : L’AUBE",
        author: "LIAM WILSON",
        country: "CANADA",
        thumb:
          "https://images.unsplash.com/photo-1529421306624-4f0c9b7b6222?auto=format&fit=crop&w=400&q=70",
        highlight: false,
      })),
    ],
    []
  );

  const selectedFilm = films.find((f) => f.id === selectedId) ?? films[0];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Layout */}
      <div className="mx-auto max-w-[1320px] px-4 py-6">
        {/* Header */}
        <header className="flex items-center justify-between">
          <button
            type="button"
            className="group inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-50 ring-1 ring-slate-200 group-hover:bg-white">
              <ChevronLeftIcon className="h-4 w-4" />
            </span>
            <span className="hidden sm:inline tracking-widest">RETOUR</span>
          </button>

          <div className="flex items-center">
            <span className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-extrabold tracking-widest text-white shadow-sm">
              MARS.AI
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-sm font-extrabold tracking-wide">PAULMICHEL</div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-red-500">
                JURY
              </div>
            </div>
            <div className="h-10 w-10 overflow-hidden rounded-full ring-2 ring-slate-200">
              <img
                alt="avatar"
                className="h-full w-full object-cover"
                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=70"
              />
            </div>
          </div>
        </header>

        {/* Main grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[330px_1fr]">
          {/* Sidebar */}
          <aside className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-widest text-slate-500">
                FILE DE VISIONNAGE
              </h2>
              <span className="rounded-full bg-red-500 px-3 py-1 text-xs font-extrabold text-white">
                600 FILMS
              </span>
            </div>

            <div className="mt-4">
              <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-slate-200">
                <SearchIcon className="h-4 w-4 text-slate-400" />
                <input
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                  placeholder="RECHERCHER UN FILM…"
                />
              </div>
            </div>

            <div className="mt-4 flex gap-2 rounded-xl bg-white p-1 ring-1 ring-slate-200">
              <TabButton
                active={activeTab === "A_VOIR"}
                onClick={() => setActiveTab("A_VOIR")}
              >
                À VOIR
              </TabButton>
              <TabButton
                active={activeTab === "NOTES"}
                onClick={() => setActiveTab("NOTES")}
              >
                NOTÉS
              </TabButton>
              <TabButton
                active={activeTab === "TOUS"}
                onClick={() => setActiveTab("TOUS")}
              >
                TOUS
              </TabButton>
            </div>

            <div className="mt-4 space-y-3">
              {films.map((film) => {
                const isSelected = film.id === selectedId;
                return (
                  <button
                    key={film.id}
                    type="button"
                    onClick={() => setSelectedId(film.id)}
                    className={[
                      "w-full rounded-2xl p-3 text-left ring-1 transition",
                      isSelected
                        ? "bg-blue-600 text-white ring-blue-600"
                        : "bg-white text-slate-900 ring-slate-200 hover:bg-slate-50",
                    ].join(" ")}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-14 w-14 overflow-hidden rounded-xl bg-slate-200 ring-1 ring-black/5">
                        <img
                          src={film.thumb}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-extrabold">
                          {film.title}
                        </div>
                        <div
                          className={[
                            "mt-1 text-xs font-bold uppercase tracking-widest",
                            isSelected ? "text-white/80" : "text-slate-500",
                          ].join(" ")}
                        >
                          {film.author} – {film.country}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Content */}
          <main className="space-y-6">
            {/* Center header / intro */}
            <section className="rounded-2xl bg-white p-2">
              <div className="flex flex-col items-center text-center">
                <div className="grid h-20 w-20 place-items-center rounded-full bg-white shadow-[0_14px_30px_rgba(0,0,0,0.10)] ring-1 ring-slate-200">
                  <div className="grid h-14 w-14 place-items-center rounded-full ring-2 ring-blue-600">
                    <PlayIcon className="h-6 w-6 text-blue-600" />
                  </div>
                </div>

                <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  PRÊT POUR LES <br className="hidden sm:block" />
                  DÉLIBÉRATIONS ?
                </h1>
                <p className="mt-3 max-w-xl text-sm font-medium text-slate-500">
                  Sélectionnez un film dans la file d&apos;attente à gauche pour commencer
                  le visionnage et attribuer une note.
                </p>

                <div className="mt-6 flex w-full max-w-2xl items-center justify-between px-4">
                  <StatBlock value="150" label="FILMS À NOTER" />
                  <div className="h-10 w-px bg-slate-200" />
                  <div className="text-center">
                    <div className="text-3xl font-extrabold tracking-tight text-red-500">
                      15 JUIN 2026
                    </div>
                    <div className="mt-1 text-xs font-extrabold uppercase tracking-[0.25em] text-slate-400">
                      CLÔTURE
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Big video thumbnail */}
            <section className="overflow-hidden rounded-3xl bg-slate-100 shadow-sm ring-1 ring-slate-200">
              <div className="relative aspect-[16/7] w-full">
                <img
                  alt="video"
                  className="absolute inset-0 h-full w-full object-cover"
                  src="https://images.unsplash.com/photo-1529421306624-4f0c9b7b6222?auto=format&fit=crop&w=1600&q=70"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent" />

                {/* YouTube-like overlay */}
                <div className="absolute inset-0 grid place-items-center">
                  <div className="grid h-16 w-24 place-items-center rounded-2xl bg-red-500/90 shadow-[0_12px_24px_rgba(0,0,0,0.18)] ring-1 ring-white/30">
                    <TrianglePlay className="h-7 w-7 text-white" />
                  </div>
                </div>
              </div>
            </section>

            {/* Rating card */}
            <section className="rounded-3xl bg-slate-100 p-7 shadow-sm ring-1 ring-slate-200">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-extrabold tracking-tight">
                    {selectedFilm.title}
                  </h2>
                  <div className="mt-2 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-blue-600">
                    <GlobeIcon className="h-4 w-4" />
                    JEAN DUPONT – FRANCE
                  </div>
                </div>

                <div className="flex items-baseline gap-1">
                  <div className="text-6xl font-extrabold leading-none">{score}</div>
                  <div className="text-lg font-bold text-slate-500">/10</div>
                </div>
              </div>

              <div className="mt-6">
                <div className="text-xs font-extrabold uppercase tracking-[0.3em] text-slate-400">
                  VOTRE ÉVALUATION
                </div>
                <div className="mt-2 text-sm font-bold text-slate-700">
                  Qualité globale
                </div>
              </div>

              <div className="mt-6">
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={score}
                  onChange={(e) => setScore(Number(e.target.value))}
                  className="w-full accent-blue-600"
                  aria-label="Note de 0 à 10"
                />
                <div className="mt-2 flex justify-between px-0.5 text-xs font-bold text-slate-500">
                  {Array.from({ length: 11 }, (_, i) => (
                    <span key={i}>{i}</span>
                  ))}
                </div>
              </div>

              <div className="mt-7 flex justify-center gap-6">
                <button
                  type="button"
                  className="min-w-[190px] rounded-xl bg-blue-600 px-6 py-4 text-sm font-extrabold uppercase tracking-wide text-white shadow-[0_10px_18px_rgba(0,0,0,0.10)] active:translate-y-[1px]"
                >
                  VALIDER <br /> MA <br /> NOTE
                </button>

                <button
                  type="button"
                  className="min-w-[190px] rounded-xl bg-slate-900 px-6 py-4 text-sm font-extrabold uppercase tracking-wide text-white shadow-[0_10px_18px_rgba(0,0,0,0.10)] active:translate-y-[1px]"
                >
                  VISIONNER <br /> LE <br /> SUIVANT
                </button>
              </div>
            </section>

            {/* Bottom action card */}
            <section className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-200">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 ring-1 ring-violet-100">
                  <UserIcon className="h-5 w-5 text-violet-500" />
                </div>
                <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-700">
                  SÉLECTIONNER OU TRIER
                </h3>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  className="rounded-xl bg-emerald-500 px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-white shadow-sm active:translate-y-[1px]"
                >
                  SÉLECTIONNER
                </button>

                <button
                  type="button"
                  className="rounded-xl bg-red-500 px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-white shadow-sm active:translate-y-[1px]"
                >
                  REFUSER
                </button>

                <button
                  type="button"
                  className="rounded-xl bg-slate-800 px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-white shadow-sm active:translate-y-[1px]"
                >
                  + PLACER DANS UNE LISTE
                </button>
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}

/* ----------------- Small UI parts ----------------- */

function TabButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "w-full rounded-lg px-3 py-2 text-xs font-extrabold uppercase tracking-widest transition",
        active
          ? "bg-slate-100 text-blue-600 ring-1 ring-slate-200"
          : "text-slate-500 hover:bg-slate-50",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function StatBlock({ value, label }) {
  return (
    <div className="text-center">
      <div className="text-4xl font-extrabold tracking-tight">{value}</div>
      <div className="mt-1 text-xs font-extrabold uppercase tracking-[0.3em] text-slate-400">
        {label}
      </div>
    </div>
  );
}

/* ----------------- Icons (inline SVG) ----------------- */

function ChevronLeftIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
  );
}

function SearchIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.3-4.3" />
      <circle cx="11" cy="11" r="7" />
    </svg>
  );
}

function PlayIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M8 5v14l11-7-11-7z" />
    </svg>
  );
}

function TrianglePlay({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M9 7.5v9l8-4.5-8-4.5z" />
    </svg>
  );
}

function GlobeIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c3 3 3 15 0 18c-3-3-3-15 0-18z" />
    </svg>
  );
}

function UserIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 21a8 8 0 10-16 0" />
      <circle cx="12" cy="8" r="4" />
    </svg>
  );
}
