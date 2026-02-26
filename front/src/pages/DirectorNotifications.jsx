import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import useNotifications from "../hooks/useNotifications";
import NotificationToasts from "../component/NotificationToasts";
import { t } from "@i18n";
import LanguageSwitch from "../component/layout/LanguageSwitch";

const TYPE_META = {
  INFO: {
    label: "Info",
    badge: "bg-t-info/20 text-t-info-light",
    border: "border-t-info/35"
  },
  WARNING: {
    label: "Moderation",
    badge: "bg-t-secondary/20 text-t-secondary",
    border: "border-t-secondary/35"
  },
  ERROR: {
    label: "Alerte",
    badge: "bg-red-950/30 text-red-200",
    border: "border-red-500/40"
  }
};

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const StatCard = ({ value, label, meta }) =>
<div className="flex flex-col gap-3 rounded-[24px] border border-white/10 bg-t-bg px-6 py-5 shadow-[0_12px_24px_rgba(0,0,0,0.28)]">
    <div className="text-3xl font-extrabold uppercase text-white">
      {value}
    </div>
    <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-white/45">
      {label}
    </div>
    {meta ?
  <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
        {meta}
      </div> :
  null}
  </div>;


export default function DirectorNotifications() {
  const storedUserId =
  typeof window !== "undefined" ? localStorage.getItem("marsai_user_id") : null;
  const userId =
  new URLSearchParams(window.location.search).get("user_id") ||
  storedUserId ||
  "";
  const [directorProfile, setDirectorProfile] = useState(null);

  const {
    notifications,
    toasts,
    loading,
    error,
    lastUpdated,
    unreadCount,
    refresh,
    markRead,
    markAllRead,
    dismissToast
  } = useNotifications({ userId });

  useEffect(() => {
    const loadProfile = async () => {
      if (!userId) {
        setDirectorProfile(null);
        return;
      }
      try {
        const response = await fetch(
          `/api/director-profiles/${encodeURIComponent(userId)}`
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = await response.json();
        setDirectorProfile(payload || null);
      } catch {
        setDirectorProfile(null);
      }
    };
    loadProfile();
  }, [userId]);

  const directorName = useMemo(() => {
    if (directorProfile?.first_name || directorProfile?.last_name) {
      return `${directorProfile?.first_name ?? ""} ${directorProfile?.last_name ?? ""}`.trim();
    }
    return t("Realisateur");
  }, [directorProfile]);

  const directorInitials = useMemo(() => {
    const first = String(directorProfile?.first_name || "").trim();
    const last = String(directorProfile?.last_name || "").trim();
    const initials = `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
    return initials || "R";
  }, [directorProfile]);

  return (
    <div className="font-system min-h-screen w-full selection:bg-t-info/30" style={{ backgroundColor: 'var(--theme-bg-deep)', color: 'var(--theme-text-primary)' }}>
      <LanguageSwitch />
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#1C398E_0%,#59168B_50%,#000000_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#050505_0%,rgba(0,0,0,0)_100%)]" />
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-t-info/20 blur-[100px]" />
        <div className="pointer-events-none absolute left-[32%] -top-10 h-96 w-96 rounded-full bg-t-secondary/20 blur-[100px]" />

        <div className="relative mx-auto w-full max-w-[1160px] px-6 pb-10 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/70">
              {t("espace realisateur / notifications")}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/director${userId ? `?user_id=${encodeURIComponent(userId)}` : ""}`}
                className="rounded-full border border-white/20 bg-black/20 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/80 transition hover:border-t-info hover:text-white"
              >
                {t("Dashboard")}
              </Link>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-start justify-between gap-6">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-[0.25em] text-white/45">
                {t("Realisateur")}
              </div>
              <h1 className="mt-3 text-4xl font-extrabold uppercase text-white">
                {t("Notifications")}
              </h1>
              <p className="mt-2 max-w-xl text-sm text-white/70">
                {t("Les selections officielles apparaissent uniquement apres validation\n                finale. Les emails sont envoyes en meme temps que les pop-ups.")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => refresh({ isPoll: false })}
                className="rounded-full border border-white/20 px-5 py-2 text-xs font-extrabold uppercase tracking-[0.18em] text-t-text transition hover:border-t-info hover:text-t-info-light"
              >
                {t("Actualiser")}
              </button>

              <Link
                to={`/director${userId ? `?user_id=${encodeURIComponent(userId)}` : ""}`}
                className="flex items-center gap-3 rounded-full border border-white/15 bg-white/5 px-4 py-2 shadow-sm transition hover:border-t-info/60"
              >
                <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-t-bg text-[11px] font-extrabold text-white">
                  {directorProfile?.avatar_url ?
                  <img
                    src={directorProfile.avatar_url}
                    alt=""
                    className="h-full w-full object-cover" /> :

                  directorInitials}
                </div>
                <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-white">
                  {directorName}
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <main className="relative z-10 -mt-2 pb-16">
        <div className="mx-auto w-full max-w-[1160px] px-6">
          <section className="grid gap-5 md:grid-cols-3">
            <StatCard
              value={unreadCount}
              label="Notifications non lues"
              meta="Pop-up actif" />

            <StatCard
              value="10s"
              label="Frequence de mise a jour"
              meta={lastUpdated ? `Dernier refresh ${formatDate(lastUpdated)}` : "En cours"} />

            <StatCard
              value="Email"
              label="Canal d'alerte"
              meta="Synchronise avec les pop-up" />

          </section>

          <section className="mt-8 rounded-[32px] border border-white/10 bg-t-bg p-6 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold uppercase tracking-[0.12em] text-white">
                  {t("Flux complet")}
                </h2>
                <p className="mt-2 text-xs text-t-text-sub">
                  {t("Tous les evenements pour vos films, avec statut de lecture.")}
                </p>
              </div>
              <button
                type="button"
                onClick={markAllRead}
                className="rounded-full bg-[linear-gradient(135deg,#2B7FFF_0%,#9810FA_100%)] px-5 py-2 text-xs font-extrabold uppercase tracking-[0.18em] text-white transition hover:brightness-110"
              >
                {t("Tout marquer lu")}
              </button>
            </div>

            <div className="mt-6 space-y-4">
              {loading ?
              <div className="rounded-2xl border border-dashed border-white/20 px-5 py-6 text-sm text-t-text-sub">
                  {t("Chargement des notifications...")}
                </div> :
              null}
              {error ?
              <div className="rounded-2xl border border-red-500/40 bg-red-950/20 px-5 py-6 text-sm text-red-200">
                  {error}
                </div> :
              null}
              {!loading && !error && notifications.length === 0 ?
              <div className="rounded-2xl border border-dashed border-white/20 px-5 py-6 text-sm text-t-text-sub">
                  {t("Aucune notification pour le moment.")}
                </div> :
              null}

              {notifications.map((notif, index) => {
                const meta = TYPE_META[notif.type] || TYPE_META.INFO;
                const isRead = Boolean(notif.read_at);
                return (
                  <div
                    key={notif.id}
                    className={`notification-card flex flex-col gap-4 rounded-2xl border ${meta.border} bg-t-bg px-5 py-5 shadow-[0_6px_16px_rgba(0,0,0,0.25)]`}
                    style={{ animationDelay: `${Math.min(index, 6) * 80}ms` }}>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] ${meta.badge}`}>

                          {meta.label}
                        </span>
                        {isRead ?
                        <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-t-text-sub">
                            {t("Lu")}
                          </span> :

                        <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-t-info-light">
                            {t("Nouveau")}
                          </span>
                        }
                      </div>
                      <span className="text-xs text-t-text-sub">
                        {formatDate(notif.created_at)}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        {notif.title}
                      </h3>
                      <p className="mt-2 text-sm text-t-text-sub">
                        {notif.content}
                      </p>
                    </div>
                    {!isRead ?
                    <div>
                        <button
                        type="button"
                        onClick={() => markRead(notif.id)}
                        className="rounded-full border border-white/20 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-t-text transition hover:border-t-info hover:text-t-info-light">
                          {t("Marquer comme lu")}

                      </button>
                      </div> :
                    null}
                  </div>);

              })}
            </div>
          </section>
        </div>
      </main>

      <NotificationToasts toasts={toasts} onDismiss={dismissToast} />
    </div>);

}
