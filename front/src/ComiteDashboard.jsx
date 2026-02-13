import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clapperboard,
  Film,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  ShieldUser,
  XCircle,
} from "lucide-react";
import { t } from "@i18n";

const normalizeStatus = (value) =>
String(value ?? "").
normalize("NFD").
replace(/[\u0300-\u036f]/g, "").
replace(/[_-]+/g, " ").
replace(/\s+/g, " ").
trim().
toLowerCase();

const NOT_SEEN_STATUSES = new Set([
"pending",
"submitted",
"not seen",
"non visionnee",
"non visionne"]
);
const TO_DISCUSS_STATUSES = new Set([
"to discuss",
"to_discuss",
"a discuter",
"discussion"]
);
const SELECTED_STATUSES = new Set(["selected", "selectionne", "selectionnee"]);
const REFUSED_STATUSES = new Set(["rejected", "refused", "refuse", "refusee"]);

const getStatusGroup = (film) => {
  const status = normalizeStatus(film?.selection_status ?? film?.status);
  if (SELECTED_STATUSES.has(status)) return "selected";
  if (REFUSED_STATUSES.has(status)) return "refused";
  if (TO_DISCUSS_STATUSES.has(status)) return "toDiscuss";
  if (film?.tri_list_id) return "toDiscuss";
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

const STATUS_META = {
  notSeen: { label: "Non visionnee", badge: "bg-white/5 text-slate-300" },
  toDiscuss: { label: "A discuter", badge: "bg-[#2B7FFF]/20 text-[#8BB8FF]" },
  selected: { label: "Selectionne", badge: "bg-[#D1FAE4] text-[#15803D]" },
  refused: { label: "Refusee", badge: "bg-[#FEE2E2] text-[#B91C1C]" }
};

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", tab: null, icon: LayoutDashboard },
  { key: "remaining", label: "Films a evaluer", tab: "remaining", icon: Clapperboard },
  { key: "toDiscuss", label: "A discuter", tab: "toDiscuss", icon: MessageSquare },
  { key: "selected", label: "Selectionnes", tab: "selected", icon: CheckCircle2 },
  { key: "refused", label: "Refuses", tab: "refused", icon: XCircle },
];

export default function ComiteDashboard() {
  const [data, setData] = useState({ counts: null, films: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filmRequestLoading, setFilmRequestLoading] = useState(false);
  const [filmRequestMessage, setFilmRequestMessage] = useState("");
  const [filmRequestError, setFilmRequestError] = useState("");
  const [filmRequestStatus, setFilmRequestStatus] = useState("");
  const [filmRequestRejectionReason, setFilmRequestRejectionReason] = useState("");
  const [lists, setLists] = useState([]);
  const [activeTab, setActiveTab] = useState("remaining");
  const [activeNav, setActiveNav] = useState("dashboard");
  const navigate = useNavigate();
  const filmSectionRef = useRef(null);

  const storedUserId =
  typeof window !== "undefined" ? localStorage.getItem("marsai_user_id") : null;
  const userId =
  new URLSearchParams(window.location.search).get("user_id") ||
  storedUserId ||
  "2";

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [dashboardRes, listsRes] = await Promise.all([
        fetch(`/api/jury-profiles/dashboard?user_id=${encodeURIComponent(userId)}`),
        fetch(`/api/comite-lists?user_id=${encodeURIComponent(userId)}`)]
        );

        if (!dashboardRes.ok) throw new Error(`HTTP ${dashboardRes.status}`);
        const payload = await dashboardRes.json();
        setData(payload);

        if (!listsRes.ok) throw new Error(`HTTP ${listsRes.status}`);
        const listsPayload = await listsRes.json();
        setLists(listsPayload?.lists || []);
      } catch (err) {
        setError(err.message || "Erreur inconnue");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [userId]);

  const loadLatestFilmRequest = async () => {
    try {
      const response = await fetch(
        `/api/comite-requests/latest?user_id=${encodeURIComponent(userId)}`
      );
      if (response.status === 404) {
        setFilmRequestStatus("");
        setFilmRequestRejectionReason("");
        return;
      }
      if (!response.ok) return;
      const payload = await response.json();
      const status = String(payload?.status || "").toUpperCase();
      setFilmRequestStatus(status);
      setFilmRequestRejectionReason(
        status === "REJECTED"
          ? String(payload?.rejection_reason || "").trim()
          : ""
      );
    } catch {
      // noop
    }
  };

  useEffect(() => {
    loadLatestFilmRequest();
  }, [userId]);

  const groups = useMemo(() => groupFilms(data?.films || []), [data]);
  const customLists = useMemo(
    () => (lists || []).filter((list) => !list.is_default),
    [lists]
  );
  const listTabs = useMemo(() => {
    const items = {};
    customLists.forEach((list) => {
      items[`list:${list.id}`] = (data?.films || []).filter(
        (film) => film.tri_list_id === list.id
      );
    });
    return items;
  }, [customLists, data]);
  const counts = useMemo(() => {
    const safeCounts = data?.counts || {};
    return {
      notSeen: safeCounts.notSeen ?? groups.notSeen.length,
      toDiscuss: safeCounts.toDiscuss ?? groups.toDiscuss.length,
      selected: safeCounts.selected ?? groups.selected.length,
      refused: safeCounts.refused ?? groups.refused.length
    };
  }, [data, groups]);

  const remainingFilms = useMemo(
    () => [...groups.notSeen, ...groups.toDiscuss],
    [groups]
  );

  const tabItems = {
    remaining: remainingFilms,
    notSeen: groups.notSeen,
    toDiscuss: groups.toDiscuss,
    selected: groups.selected,
    refused: groups.refused,
    ...listTabs
  };

  const total = counts.notSeen + counts.toDiscuss + counts.selected + counts.refused;
  const completed = counts.selected + counts.refused;
  const progress = total > 0 ? Math.round(completed / total * 100) : 0;

  const handleNavClick = (item) => {
    setActiveNav(item.key);
    if (item.tab) {
      setActiveTab(item.tab);
    }
    if (item.key === "remaining") {
      navigate(`/test?user_id=${encodeURIComponent(userId)}`);
      return;
    }
    if (item.key === "dashboard") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      filmSectionRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("marsai_user_id");
    localStorage.removeItem("marsai_user_role");
    navigate("/");
  };

  const handleRequestMoreFilms = async () => {
    setFilmRequestLoading(true);
    setFilmRequestMessage("");
    setFilmRequestError("");
    try {
      const response = await fetch("/api/comite-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": String(userId),
        },
        body: JSON.stringify({
          requested_count: 10,
        }),
      });

      let payload = null;
      try {
        payload = await response.json();
      } catch {
        // noop
      }

      if (!response.ok) {
        throw new Error(payload?.message || payload?.error || `HTTP ${response.status}`);
      }

      setFilmRequestMessage(payload?.message || "Demande envoyee a l administrateur.");
      setFilmRequestStatus("PENDING");
      setFilmRequestRejectionReason("");
      await loadLatestFilmRequest();
    } catch (err) {
      setFilmRequestError(err.message || "Impossible d envoyer la demande.");
    } finally {
      setFilmRequestLoading(false);
    }
  };

  const open = () =>{
    const bar = document.getElementById("bar")
    bar.classList.toggle("ml-80")
    console.log("rhahim")


  }
  return (
    <div className="font-system min-h-screen bg-[#050505] text-slate-100 selection:bg-[#2B7FFF]/30">
      <section className="relative h-[320px] overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#1C398E_0%,#59168B_50%,#000000_100%)]" />
        <div className="absolute inset-0 opacity-40 bg-[linear-gradient(180deg,#050505_0%,rgba(0,0,0,0)_100%)]" />
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#2B7FFF]/20 blur-[100px]" />
        <div className="pointer-events-none absolute right-8 top-8 h-96 w-96 rounded-full bg-[#AD46FF]/20 blur-[100px]" />

        <div className="relative mx-auto flex h-full w-full max-w-[2176px] items-start justify-between px-6 pt-8">
          <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/70">
            {t("espace comite / profil desktop")}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-white/20 bg-black/30 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/80 transition hover:border-[#2B7FFF] hover:text-white"
          >
            {t("Deconnexion")}
          </button>
        </div>
      </section>

      <main className="relative z-10 -mt-20 pb-16 sm:-mt-24">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6">
          <section className="rounded-[32px] border border-white/10 bg-[#0f0f10] px-7 py-7 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)] sm:px-10 sm:py-10 lg:px-12">
            <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex gap-8">
                <div className="relative h-28 w-28 shrink-0 sm:h-36 sm:w-36">
                  <div className="absolute inset-0 rounded-full bg-[linear-gradient(135deg,#2B7FFF_0%,#9810FA_100%)] opacity-50 blur-2xl" />
                  <div className="relative flex h-full w-full items-center justify-center rounded-full border-4 border-[#050505] bg-[#111111]">
                    <ShieldUser size={44} />
                  </div>
                </div>
                <div className="space-y-3">
                  <p className="text-3xl font-black uppercase tracking-[-0.05em] text-white sm:text-5xl">
                    {t("Comite management")}
                  </p>
                  <p className="max-w-[620px] text-sm italic text-white/70">
                    {t("Analyse rapide des films restants a evaluer et des decisions prises.")}
                  </p>
                  <div className="flex flex-wrap gap-3 text-[11px] font-bold uppercase tracking-[0.16em] text-white/45">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2">
                      <MapPin size={14} className="text-[#2B7FFF]" />
                      {t("Comite international")}
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2">
                      <CalendarDays size={14} className="text-[#AD46FF]" />
                      {t("Depuis Janvier 2024")}
                    </div>
                  </div>
                </div>
              </div>

              <div className="w-full rounded-[24px] border border-white/10 bg-white/[0.02] px-7 py-7 lg:w-[360px]">
                <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40">
                  {t("Audience")}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-3xl font-black tracking-[-0.05em] text-white">{progress}%</div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">{t("Avancement")}</div>
                  </div>
                  <div>
                    <div className="text-3xl font-black tracking-[-0.05em] text-white">{total || 0}</div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">{t("Films")}</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="relative overflow-hidden rounded-[32px] border border-[#2B7FFF]/25 bg-[linear-gradient(135deg,rgba(21,93,252,0.2)_0%,rgba(28,57,142,0.1)_100%)] px-8 py-8 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)]">
              <Film className="h-6 w-6 text-[#51A2FF]" />
              <div className="mt-6 text-4xl font-black tracking-[-0.06em] text-white">{completed}</div>
              <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">{t("Films evalues")}</div>
              <Film className="pointer-events-none absolute -right-3 -top-3 h-24 w-24 text-white/5" />
            </div>

            <div className="relative overflow-hidden rounded-[32px] border border-[#F6339A]/25 bg-[linear-gradient(135deg,rgba(230,0,118,0.2)_0%,rgba(134,16,67,0.1)_100%)] px-8 py-8 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)]">
              <MessageSquare className="h-6 w-6 text-[#FB64B6]" />
              <div className="mt-6 text-4xl font-black tracking-[-0.06em] text-white">{counts.toDiscuss}</div>
              <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">{t("A discuter")}</div>
              <MessageSquare className="pointer-events-none absolute -right-3 -top-3 h-24 w-24 text-white/5" />
            </div>

            <div className="relative overflow-hidden rounded-[32px] border border-[#AD46FF]/25 bg-[linear-gradient(135deg,rgba(152,16,250,0.2)_0%,rgba(89,22,139,0.1)_100%)] px-8 py-8 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)]">
              <BarChart3 className="h-6 w-6 text-[#C27AFF]" />
              <div className="mt-6 text-4xl font-black tracking-[-0.06em] text-white">{counts.notSeen}</div>
              <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">{t("Non visionnes")}</div>
              <BarChart3 className="pointer-events-none absolute -right-3 -top-3 h-24 w-24 text-white/5" />
            </div>
          </section>

          <section className="mt-8 rounded-[24px] border border-white/10 bg-white/[0.03] p-3">
            <div className="flex flex-wrap items-center gap-3">
              {NAV_ITEMS.map((item) => {
                const isActive = activeNav === item.key;
                const NavIcon = item.icon || Film;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleNavClick(item)}
                    className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-[11px] font-extrabold uppercase tracking-[0.14em] transition ${
                      isActive
                        ? "bg-white text-black shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)]"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    <NavIcon size={14} />
                    {item.label}
                    {isActive ? <ArrowRight size={14} /> : null}
                  </button>
                );
              })}
            </div>
          </section>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleRequestMoreFilms}
              disabled={filmRequestLoading}
              className="rounded-2xl bg-white px-6 py-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-black shadow-[0_20px_25px_-5px_rgba(0,0,0,0.15)] transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {filmRequestLoading ? t("Envoi...") : t("Demander un film")}
            </button>
            <div className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/70">
              {t("Objectif")} : {total || 0}
            </div>
          </div>

          <div className="mt-4 max-w-[1000px] space-y-3">
            {filmRequestStatus ? (
              <div className="rounded-2xl border border-white/10 bg-[#0f0f10] px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
                {t("Statut demande")} :{" "}
                {filmRequestStatus === "PENDING"
                  ? "EN ATTENTE"
                  : filmRequestStatus === "APPROVED"
                  ? "ACCEPTEE"
                  : filmRequestStatus === "REJECTED"
                  ? "REFUSEE"
                  : filmRequestStatus}
              </div>
            ) : null}

            {filmRequestStatus === "REJECTED" ? (
              <div className="rounded-2xl border border-red-500/40 bg-red-950/20 px-4 py-3 text-xs font-semibold tracking-[0.06em] text-red-200">
                Motif du refus : {filmRequestRejectionReason || "Aucun motif fourni par l administrateur."}
              </div>
            ) : null}

            {filmRequestMessage ? (
              <div className="rounded-2xl border border-green-500/40 bg-green-950/20 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-green-200">
                {filmRequestMessage}
              </div>
            ) : null}

            {filmRequestError ? (
              <div className="rounded-2xl border border-red-500/40 bg-red-950/20 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-red-200">
                {filmRequestError}
              </div>
            ) : null}
          </div>

          <section className="mt-7 rounded-[24px] border border-white/10 bg-[#0f0f10] px-7 py-7 shadow-[0_4px_10px_rgba(0,0,0,0.05)] sm:mt-8 sm:px-10 sm:py-10 md:px-12">
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div>
                <h2 className="text-lg font-extrabold uppercase tracking-[0.16em] text-white">
                  {t("Films a evaluer")}
                </h2>
                <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-300">
                  {t("Selectionnes ou refuses = retires de la liste")}
                </div>
              </div>
              {loading ? (
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{t("Chargement...")}</span>
              ) : null}
            </div>

            <div className="mt-6 flex flex-wrap gap-4">
              {[
                { key: "remaining", label: `A evaluer (${remainingFilms.length})` },
                { key: "notSeen", label: "Non visionnee" },
                { key: "toDiscuss", label: "A discuter" },
                { key: "selected", label: "Selectionnes" },
                { key: "refused", label: "Refuses" },
                ...customLists.map((list) => ({
                  key: `list:${list.id}`,
                  label: `${list.name} (${listTabs[`list:${list.id}`]?.length ?? 0})`,
                })),
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.key);
                    if (["remaining", "toDiscuss", "selected", "refused"].includes(tab.key)) {
                      setActiveNav(tab.key);
                    } else {
                      setActiveNav("remaining");
                    }
                  }}
                  className={`rounded-full px-5 py-2 text-[11px] font-extrabold uppercase tracking-[0.14em] ${
                    activeTab === tab.key
                      ? "bg-[linear-gradient(135deg,#2B7FFF_0%,#9810FA_100%)] text-white"
                      : "bg-white/5 text-slate-300"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {error ? (
              <div className="mt-6 rounded-2xl border border-red-500/40 bg-red-950/20 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-red-200">
                {t("Erreur API :")} {error}
              </div>
            ) : null}

            <div ref={filmSectionRef} className="mt-8 space-y-4">
              {tabItems[activeTab].length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/20 px-5 py-6 text-sm text-slate-400">
                  {t("Aucun film dans cette section.")}
                </div>
              ) : (
                tabItems[activeTab].map((film) => (
                  <div
                    key={film.id ?? film.title}
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      navigate(`/test?user_id=${encodeURIComponent(userId)}&film_id=${film.id}`)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        navigate(`/test?user_id=${encodeURIComponent(userId)}&film_id=${film.id}`);
                      }
                    }}
                    className="flex cursor-pointer items-start justify-between gap-8 rounded-2xl border border-white/10 bg-[#0f0f10] px-6 py-5 transition hover:border-[#2B7FFF]/60 hover:bg-white/5"
                  >
                    <div>
                      <p className="text-sm font-bold uppercase tracking-[0.08em] text-white">
                        {film.title || t("Film sans titre")}
                      </p>
                      <p className="mt-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-300">
                        {film.tri_list_name ? `Liste : ${film.tri_list_name}` : t("Sans liste")}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] ${
                        STATUS_META[getStatusGroup(film)].badge
                      }`}
                    >
                      {STATUS_META[getStatusGroup(film)].label}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );

}
