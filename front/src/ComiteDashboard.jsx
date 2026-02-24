import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Film, ShieldUser } from "lucide-react";
import { useTranslation } from "react-i18next";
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
<<<<<<< HEAD
  notSeen: { label: "Non visionnee", badge: "bg-[#F1F5F9] text-t-muted" },
  toDiscuss: { label: "A discuter", badge: "bg-[#FFEEEC] text-t-error" },
  selected: { label: "Selectionne", badge: "bg-[#D1FAE4] text-[#15803D]" },
  refused: { label: "Refusee", badge: "bg-[#FEE2E2] text-[#B91C1C]" }
=======
  notSeen: { badge: "bg-[#F1F5F9] text-[#64748B]" },
  toDiscuss: { badge: "bg-[#FFEEEC] text-[#FF5845]" },
  selected: { badge: "bg-[#D1FAE4] text-[#15803D]" },
  refused: { badge: "bg-[#FEE2E2] text-[#B91C1C]" }
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
};

const NAV_ITEMS = [
{ key: "dashboard", tab: null },
{ key: "remaining", tab: "remaining" },
{ key: "toDiscuss", tab: "toDiscuss" },
{ key: "selected", tab: "selected" },
{ key: "refused", tab: "refused" }];

const parseUserId = (value) => {
  const parsed = Number(String(value ?? "").trim());
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return String(parsed);
};

const images = {

}

const StatCard = ({
  iconTone,
  pillTone,
  pillText,
  value,
  label,
  meta,
  progress,
  progressTone,
  dark,
  icon: Icon
}) => {
  // Mapping tone to admin theme colors
  const getGlowColor = () => {
     if (pillTone?.includes('blue')) return 'group-hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] group-hover:border-blue-500/50';
     if (pillTone?.includes('orange')) return 'group-hover:shadow-[0_0_20px_rgba(249,115,22,0.3)] group-hover:border-orange-500/50';
     if (pillTone?.includes('emerald')) return 'group-hover:shadow-[0_0_20px_rgba(34,242,162,0.3)] group-hover:border-emerald-500/50';
     if (pillTone?.includes('rose')) return 'group-hover:shadow-[0_0_20px_rgba(239,68,68,0.3)] group-hover:border-rose-500/50';
     return 'group-hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] group-hover:border-slate-500/50';
  };

  return (
  <div
    className={`group relative flex flex-col gap-4 overflow-hidden rounded-[20px] p-6 transition-all duration-300 backdrop-blur-md border border-white/5 bg-t-bg/80 ${getGlowColor()} hover:-translate-y-1`}>
    
    <div className="absolute inset-0 bg-linear-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    
    <div className="relative z-10 flex items-center justify-between">
      <div className={`flex h-10 w-10 items-center justify-center rounded-lg transition-all duration-300 bg-white/5 group-hover:scale-110 group-hover:bg-white/10 ring-1 ring-white/10`}>
        {Icon ? <Icon size={20} className="text-t-text" /> : <Film size={20} className="text-t-text" />}
      </div>
      {pillText ? (
        <div
          className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border ${
             pillTone || "bg-slate-800/50 text-t-text-sub border-slate-700"
            }`}
        >
          {pillText}
        </div>
      ) : null}
    </div>
    <div className="relative z-10">
      <div className="text-3xl font-black tracking-tight text-white font-['Orbitron']">{value}</div>
      <div className="mt-1 text-[11px] font-bold uppercase tracking-widest text-t-text-sub">
        {label}
      </div>
    </div>
    {meta ?
  <div className="relative z-10 text-[10px] font-medium uppercase tracking-widest text-t-primary drop-shadow-[0_0_5px_rgba(0,242,255,0.5)]">
        {meta}
      </div> :
  null}
    {typeof progress === "number" ?
  <div className="relative z-10 mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
        <div
      className={`h-full rounded-full ${progressTone || "bg-linear-to-r from-blue-600 to-cyan-500 shadows-[0_0_10px_rgba(0,242,255,0.5)]"}`}
      style={{ width: `${Math.min(progress, 100)}%` }} />
      </div> :
  null}
  </div>
  );
}


export default function ComiteDashboard() {
  const { i18n } = useTranslation();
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

  const queryUserId =
  typeof window !== "undefined" ? parseUserId(new URLSearchParams(window.location.search).get("user_id")) : null;
  const storedUserId =
  typeof window !== "undefined" ? parseUserId(localStorage.getItem("marsai_user_id")) : null;
  const userId = queryUserId || storedUserId;

  useEffect(() => {
    if (!userId) return;
    localStorage.setItem("marsai_user_id", userId);
  }, [userId]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      if (!userId) {
        setError(t("Session invalide. Reconnectez-vous."));
        setLoading(false);
        return;
      }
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
        setError(err.message || t("Erreur inconnue"));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [userId]);

  const loadLatestFilmRequest = async () => {
    if (!userId) return;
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
  const activeLang = (i18n.resolvedLanguage || i18n.language || "fr").split("-")[0];
  const navLabels = {
    dashboard: t("Dashboard"),
    remaining: t("Films a evaluer"),
    toDiscuss: t("A discuter"),
    selected: t("Selectionnes"),
    refused: t("Refuses"),
  };
  const statusLabels = {
    notSeen: t("Non visionnee"),
    toDiscuss: t("A discuter"),
    selected: t("Selectionne"),
    refused: t("Refusee"),
  };

  const handleNavClick = (item) => {
    setActiveNav(item.key);
    if (item.tab) {
      setActiveTab(item.tab);
    }
    if (item.key === "remaining") {
      if (!userId) {
        navigate("/login");
        return;
      }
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
    navigate("/login");
  };

  const handleRequestMoreFilms = async () => {
    if (!userId) {
      setFilmRequestError(t("Session invalide. Reconnectez-vous."));
      return;
    }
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

      setFilmRequestMessage(payload?.message || t("Demande envoyee a l administrateur."));
      setFilmRequestStatus("PENDING");
      setFilmRequestRejectionReason("");
      await loadLatestFilmRequest();
    } catch (err) {
      setFilmRequestError(err.message || t("Impossible d envoyer la demande."));
    } finally {
      setFilmRequestLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-t-bg-deep text-t-text font-['Outfit'] selection:bg-t-primary selection:text-t-btn-text">
      <div className="flex min-h-screen w-full">
        {/* SIDEBAR */}
        <aside className="hidden lg:flex w-70 flex-col gap-8 border-r border-white/5 bg-t-bg px-6 py-8 relative overflow-hidden">
          {/* Neon Glow element sidebar */}
          <div className="absolute top-0 left-0 w-full h-50 bg-blue-500 opacity-[0.03] blur-[80px] pointer-events-none" />
          
          <div className="relative z-10 flex items-center gap-3 px-2">
            <div className="h-8 w-8 rounded bg-linear-to-br from-indigo-600 to-sky-500 flex items-center justify-center text-white font-bold shadow-[0_0_15px_rgba(59,130,246,0.5)]">
              M
            </div>
            <span className="text-xl font-black tracking-widest text-white font-['Orbitron']">
              MARS<span className="text-t-primary">.AI</span>
            </span>
          </div>

          <nav className="relative z-10 flex flex-col gap-2 mt-4">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`group flex items-center gap-4 rounded-xl px-4 py-3.5 text-xs font-bold uppercase tracking-widest transition-all duration-300 ${isActive ?
                  "bg-linear-to-r from-blue-500/20 to-t-primary/10 text-white border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.2)]" :
                  "text-t-text-sub hover:bg-white/5 hover:text-white border border-transparent"}`
                  }>
<<<<<<< HEAD
                  <Film size={18} className={`transition-colors ${isActive ? "text-t-primary" : "text-t-muted group-hover:text-white"}`} />
                  {item.label}
=======
                  <Film size={18} className={`transition-colors ${isActive ? "text-[#00f2ff]" : "text-slate-500 group-hover:text-white"}`} />
                  {navLabels[item.key]}
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                </button>);
            })}
          </nav>
          
          <div className="mt-auto relative z-10">
<<<<<<< HEAD
             <div className="rounded-xl bg-linear-to-br from-t-bg-alt to-t-bg p-5 border border-white/5 shadow-lg">
                <p className="text-[10px] uppercase tracking-widest text-t-muted mb-2">Votre progression</p>
=======
             <div className="rounded-xl bg-linear-to-br from-[#131721] to-[#0f1117] p-5 border border-white/5 shadow-lg">
                <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">{t("Votre progression")}</p>
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                <div className="flex items-end justify-between mb-2">
                   <span className="text-2xl font-black text-white font-['Orbitron']">{progress}%</span>
                   <span className="text-xs text-t-primary">{completed}/{total}</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                   <div className="h-full bg-linear-to-r from-blue-500 to-t-primary" style={{width: `${Math.min(progress, 100)}%`}} />
                </div>
             </div>
          </div>
        </aside>


        <main className="flex-1 bg-t-bg-deep px-6 py-10 md:px-12 relative overflow-hidden">
          {/* Background Ambient Glows */}
          <div className="absolute top-[10%] right-[10%] w-125 h-125 bg-t-secondary opacity-[0.03] blur-[100px] pointer-events-none rounded-full" />
          <div className="absolute bottom-[10%] left-[20%] w-100 h-100 bg-blue-500 opacity-[0.03] blur-[100px] pointer-events-none rounded-full" />
        
          <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-10">
            {/* Header */}
            <header className="flex items-center justify-between border-b border-white/5 pb-6">
              <div className="flex flex-col gap-1">
<<<<<<< HEAD
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-t-primary drop-shadow-[0_0_8px_rgba(0,242,255,0.4)]">
                 Systeme d'Evaluation
=======
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#00f2ff] drop-shadow-[0_0_8px_rgba(0,242,255,0.4)]">
                 {t("Systeme d'Evaluation")}
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                </p>
                <div className="flex items-center gap-3">
                   <h1 className="text-3xl font-black uppercase text-white font-['Orbitron'] tracking-wide">
                    {t("Dashboard Comite")}
                   </h1>
                </div>
              </div>

              <div className="flex items-center gap-6">
                 <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5 p-1">
                  {["fr", "en"].map((lang) =>
                  <button
                    key={lang}
                    type="button"
                    onClick={() => i18n.changeLanguage(lang)}
                    className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest transition-all ${
                    activeLang === lang ?
                    "bg-t-primary/15 text-t-primary shadow-[0_0_12px_rgba(0,242,255,0.25)]" :
                    "text-t-text-sub hover:text-white hover:bg-white/8"}`
                    }
                    aria-pressed={activeLang === lang}
                    title={lang === "fr" ? t("Français") : t("English")}>
                      {lang.toUpperCase()}
                    </button>
                  )}
                </div>

                 <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold uppercase tracking-wider text-white">
                    {t("Expert Member")}
                  </p>
                  <p className="text-[10px] font-medium text-t-muted">{t("comite@email.com")}</p>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-t-bg-alt ring-1 ring-white/10 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                    <ShieldUser size={20} className="text-t-primary" />
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="hidden sm:block rounded-full border border-white/10 bg-white/5 px-5 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-t-text-sub transition hover:bg-white/10 hover:text-white hover:border-white/20 hover:shadow-[0_0_15px_rgba(255,255,255,0.05)]">
                    {t("Deconnexion")}
                  </button>
                </div>
              </div>
            </header>

            <section className="flex flex-col gap-10">
              
              <div className="flex flex-col gap-6 md:flex-row md:items-end justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                     <span className="h-2 w-2 rounded-full bg-t-primary animate-pulse" />
                     <h2 className="text-2xl font-bold tracking-wide text-white font-['Orbitron']">
                      {t("Overview")}
                    </h2>
                  </div>
                  <p className="text-sm font-light text-t-text-sub max-w-lg">
                    {t("Accedez aux films assignes, enregistrez vos votes et suivez l'evolution de la selection officielle en temps reel.")}
                  </p>
                </div>
                  <button
                  type="button"
                  onClick={handleRequestMoreFilms}
                  disabled={filmRequestLoading}
                  className="group relative overflow-hidden rounded-lg bg-blue-500 px-6 py-3 text-xs font-bold uppercase tracking-[0.15em] text-white shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all hover:shadow-[0_0_30px_rgba(59,130,246,0.6)] disabled:opacity-50 disabled:cursor-not-allowed">
                  <span className="relative z-10 flex items-center gap-2">
                      {filmRequestLoading ? t("Transmission...") : t("Demander un lot")}
                      {!filmRequestLoading && <Film size={16} />}
                  </span>
                  <div className="absolute inset-0 bg-white/20 opacity-0 transition-opacity group-hover:opacity-100 mix-blend-overlay" />
                </button>
              </div>

              {/* Status Messages for Film Request */}
              <div className="flex flex-col gap-3">
                 {filmRequestStatus ? (
                  <div className={`flex items-center gap-3 rounded-xl border px-6 py-4 text-xs font-bold uppercase tracking-widest backdrop-blur-sm ${
                    filmRequestStatus === "PENDING" ? "border-amber-500/30 bg-amber-500/10 text-amber-500" :
                    filmRequestStatus === "APPROVED" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500" :
                    filmRequestStatus === "REJECTED" ? "border-rose-500/30 bg-rose-500/10 text-rose-500" :
                    "border-slate-700 bg-slate-800/50 text-t-text-sub"
                  }`}>
                    {t("Statut demande")} : {filmRequestStatus}
                  </div>
                ) : null}

                {filmRequestStatus === "REJECTED" && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 px-6 py-4 text-sm font-medium text-rose-400">
                    <span className="font-bold uppercase tracking-wider text-rose-500 mr-2">{t("Motif")}:</span> 
                    {filmRequestRejectionReason || t("Aucun motif fourni par l administration.")}
                  </div>
                )}
              </div>

              {/* KPIS Grid */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                 <div className="md:col-span-2">
                   <StatCard
                    pillTone="bg-blue-500/10 text-blue-400 border-blue-500/30"
                    icon={Film}
                    pillText={`${t("Quota")} : ${total || 0}`}
                    value={completed}
                    label={t("Films traites")}
                    meta={`${progress}% ${t("completion")}`}
                    progress={progress}
                    progressTone="bg-gradient-to-r from-blue-600 to-cyan-400" />
                 </div>

                 <div className="md:col-span-2">
                    <StatCard
                    iconTone="bg-orange-500/10 text-orange-400"
                    icon={ShieldUser}
                    pillTone="bg-orange-500/10 text-orange-400 border-orange-500/30"
                    value={`${completed}/${total || 0}`}
                    label={t("Avancement Global")}
                    meta={t("Synchronisation temps reel")}
                    progress={progress}
                    progressTone="bg-gradient-to-r from-orange-600 to-amber-500" />
                 </div>
                 
                  <StatCard
                    pillTone="bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                    value={counts.selected}
                    label={t("Selectionnes")}
                    meta={t("Confirme")} 
                  />

                   <StatCard
                    pillTone="bg-rose-500/10 text-rose-400 border-rose-500/30"
                    value={counts.refused}
                    label={t("Refuses")}
                    meta={t("Rejete")} 
                  />

                   <StatCard
                    pillTone="bg-amber-500/10 text-amber-400 border-amber-500/30"
                    value={counts.toDiscuss}
                    label={t("A debattre")}
                    meta={t("En attente")} 
                  />

                  <StatCard
                    pillTone="bg-slate-700/30 text-t-text-sub border-slate-600/30"
                    value={counts.notSeen}
                    label={t("Non vus")}
                    meta={t("A traites")} 
                  />
              </div>

              {/* Films List Section */}
              <div className="overflow-hidden rounded-[20px] border border-white/5 bg-t-bg-alt/80 backdrop-blur-md shadow-2xl relative">
                <div className="border-b border-white/5 bg-white/2 px-8 py-6">
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                    <div>
                      <h2 className="text-lg font-black uppercase tracking-widest text-white font-['Orbitron']">
                        {t("Flux de visionnage")}
                      </h2>
                      <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-t-primary drop-shadow-[0_0_5px_rgba(0,242,255,0.4)]">
                        {t("Base de données active")}
                      </p>
                    </div>
                    {loading && (
                      <div className="flex items-center gap-2 px-3 py-1 rounded border border-cyan-500/30 bg-cyan-950/30 text-cyan-400 text-[10px] font-bold uppercase tracking-wider">
                         <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" />
                        {t("Data sync...")}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2 text-[10px] font-bold uppercase tracking-widest">
                    {[
                    { key: "remaining", label: `${t("Tous")} (${remainingFilms.length})` },
                    { key: "notSeen", label: t("Non vus") },
                    { key: "toDiscuss", label: t("A debattre") },
                    { key: "selected", label: t("Selection") },
                    { key: "refused", label: t("Refus") },
                    ...customLists.map((list) => ({
                      key: `list:${list.id}`,
                      label: `${list.name} (${listTabs[`list:${list.id}`]?.length ?? 0})`
                    }))].
                    map((tab) =>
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
                      className={`relative overflow-hidden rounded px-4 py-2 transition-all duration-200 border ${activeTab === tab.key ?
                      "bg-blue-500/20 border-blue-500/50 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)]" :
                      "bg-transparent border-transparent text-t-muted hover:text-t-text-sub hover:bg-white/5 hover:border-white/10"}`
                      }>
                        {tab.label}
                      </button>
                    )}
                  </div>
                </div>

                {error && (
                   <div className="m-8 rounded border border-rose-500/30 bg-rose-500/10 px-6 py-4 text-xs font-bold uppercase tracking-widest text-rose-500">
                    {t("System Error :")} {error}
                  </div>
                )}

                <div ref={filmSectionRef} className="space-y-4 p-8 min-h-75">
                  {tabItems[activeTab].length === 0 ? (
                  <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/2 text-center">
                      <Film size={32} className="mb-4 text-t-muted" />
                      <p className="text-xs font-bold uppercase tracking-widest text-t-muted">{t("Aucune donnee dans ce secteur")}</p>
                    </div> 
                  ) : (
                  tabItems[activeTab].map((film) => {
                     const statusGroup = getStatusGroup(film);
                     const isImportant = statusGroup === 'toDiscuss';
                     const isDone = statusGroup === 'selected' || statusGroup === 'refused';
                     
	                     return (
	                      <div
	                        key={film.id ?? film.title}
	                        role="button"
	                        tabIndex={0}
	                        onClick={() => {
	                        if (!userId) {
	                          navigate("/login");
	                          return;
	                        }
	                        navigate(`/test?user_id=${encodeURIComponent(userId)}&film_id=${film.id}`);
	                      }}
	                        onKeyDown={(event) => {
	                          if (event.key === "Enter" || event.key === " ") {
	                            if (!userId) {
	                              navigate("/login");
	                              return;
	                            }
	                            navigate(`/test?user_id=${encodeURIComponent(userId)}&film_id=${film.id}`);
	                          }
	                        }}
                        className={`group relative flex cursor-pointer flex-col gap-4 rounded-xl border bg-t-bg-tertiary/50 p-4 transition-all duration-200 hover:bg-t-bg-tertiary sm:flex-row sm:items-center sm:justify-between
                          ${isImportant ? 'border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.1)]' : 
                            isDone ? 'border-white/5 opacity-50 hover:opacity-100' :
                            'border-white/5 hover:border-cyan-500/30 hover:shadow-[0_0_15px_rgba(6,182,212,0.1)]'
                          }
                        `}>
                            {/* Hover Gradient Effect */}
                            <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-t-primary to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

                            <div className="flex items-start gap-4">
                               <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded bg-white/5 text-sm font-bold transition-all border border-white/10
                                  ${isImportant ? 'text-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.2)]' :
                                    isDone ? 'text-t-muted' :
                                    'text-white group-hover:text-cyan-400 group-hover:border-cyan-500/30 group-hover:shadow-[0_0_10px_rgba(6,182,212,0.2)]'
                                  }
                               `}>
                                  {film.title ? film.title.charAt(0).toUpperCase() : "?"}
                               </div>

                                <div>
                                  <p className="text-sm font-bold uppercase tracking-wide text-t-text group-hover:text-white transition-colors">
                                    {film.title || t("Film sans titre")}
                                  </p>
                                  <div className="mt-1 flex items-center gap-2">
                                     <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-t-muted group-hover:text-t-primary transition-colors">
                                      {film.tri_list_name ? film.tri_list_name : t("Standard Flow")}
                                    </span>
                                  </div>
                                </div>
                            </div>

                            <span
                          className={`self-start rounded px-2 py-1 text-[9px] font-black uppercase tracking-[0.15em] border sm:self-center 
                              ${statusGroup === 'toDiscuss' ? 'bg-amber-950/30 text-amber-500 border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]' : ''}
                              ${statusGroup === 'selected' ? 'bg-emerald-950/30 text-emerald-500 border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]' : ''}
                              ${statusGroup === 'refused' ? 'bg-rose-950/30 text-rose-500 border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.2)]' : ''}
                              ${statusGroup === 'notSeen' ? 'bg-slate-800/30 text-t-text-sub border-slate-700/30' : ''}
                          `}>
                              {statusLabels[statusGroup]}
                            </span>
                              
                             <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100 hidden sm:block">
                                <span className="text-cyan-400 drop-shadow-[0_0_5px_rgba(6,182,212,0.8)]">►</span>
                             </div>
                          </div>
                      )
                    })
                  )}
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>);

}
