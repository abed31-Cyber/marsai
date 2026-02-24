import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { CalendarDays, Clapperboard, Eye, Film, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import useNotifications from "../hooks/useNotifications";
import NotificationToasts from "../component/NotificationToasts";
import toast from "react-hot-toast";
import { emailUpdateSchema, profileUpdateSchema } from "../validation/schemas.js";
import { t } from "@i18n";
import { getCountryOptions, isKnownCountryValue } from "../constants/countries.js";

const normalizeStatus = (value) =>
  String(value ?? "").
    normalize("NFD").
    replace(/[\u0300-\u036f]/g, "").
    replace(/[_-]+/g, " ").
    replace(/\s+/g, " ").
    trim().
    toLowerCase();

const SELECTED_STATUSES = new Set(["selected", "selectionne", "selectionnee"]);
const REFUSED_STATUSES = new Set(["rejected", "refused", "refuse", "refusee"]);

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
};

const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const formatCompact = (value) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return "0";
  return new Intl.NumberFormat("fr-FR", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(parsed);
};

const toSafeNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const normalizeDateInput = (value) => {
  if (!value) return "";
  const raw = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toISOString().slice(0, 10);
};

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
    badge: "bg-[#FEE2E2] text-[#B91C1C]",
    border: "border-red-500/35"
  }
};

export default function DashboardRealisateur() {
  const { i18n } = useTranslation();
  const [films, setFilms] = useState([]);
  const [profile, setProfile] = useState(null);
  const [userEmail, setUserEmail] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [profileStatus, setProfileStatus] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [youtubeStatus, setYoutubeStatus] = useState({
    loading: false,
    connected: false,
    channelTitle: "",
    connectedAt: "",
    error: "",
  });
  const navigate = useNavigate();
  const countryOptions = useMemo(
    () => getCountryOptions(i18n.resolvedLanguage || i18n.language || "fr"),
    [i18n.resolvedLanguage, i18n.language]
  );
  const countryOptionsForField = useMemo(() => {
    const normalized = String(profile?.country || "").trim();
    if (!normalized || isKnownCountryValue(normalized)) {
      return countryOptions;
    }
    return [
      { code: `legacy-${normalized}`, value: normalized, label: normalized },
      ...countryOptions,
    ];
  }, [countryOptions, profile?.country]);

  const searchParams =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const storedUserId =
    typeof window !== "undefined" ? localStorage.getItem("marsai_user_id") : null;
  const userId = searchParams.get("user_id") || storedUserId;

  const {
    notifications,
    toasts: notificationToasts,
    loading: notificationsLoading,
    error: notificationsError,
    unreadCount,
    markRead,
    markAllRead,
    dismissToast
  } = useNotifications({ userId });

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
      const msg = err.message || "Erreur lors du chargement";
      setError(msg);
      toast.error(`Erreur lors du chargement(${msg})`);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    if (!userId) return;
    try {
      const response = await fetch(
        `/api/director-profiles/${encodeURIComponent(userId)}`
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      setProfile(payload || null);
    } catch (err) {
      setProfileStatus(err.message || "Erreur chargement profil");
    }
  };

  const fetchUser = async () => {
    if (!userId) return;
    try {
      const response = await fetch(`/api/users/${encodeURIComponent(userId)}`);
      if (!response.ok) return;
      const payload = await response.json();
      setUserEmail(payload?.email || "");
    } catch {
      setUserEmail("");
    }
  };

  const fetchYoutubeStatus = async () => {
    if (!userId) return;
    setYoutubeStatus((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const response = await fetch("/api/auth/youtube/status", {
        headers: {
          "x-user-id": userId
        }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      setYoutubeStatus({
        loading: false,
        connected: Boolean(payload?.connected),
        channelTitle: String(payload?.channel_title || "").trim(),
        connectedAt: String(payload?.connected_at || "").trim(),
        error: "",
      });
    } catch (err) {
      setYoutubeStatus({
        loading: false,
        connected: false,
        channelTitle: "",
        connectedAt: "",
        error: err.message || "Erreur connexion YouTube",
      });
    }
  };

  const handleYoutubeConnect = async () => {
    if (!userId) return;
    const toastId = toast.loading("Connexion YouTube...");
    try {
      const response = await fetch("/api/auth/youtube/connect?return_to=/director", {
        headers: {
          "x-user-id": userId
        }
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.auth_url) {
        throw new Error(payload?.message || `HTTP ${response.status}`);
      }
      toast.success("Redirection vers Google...", { id: toastId });
      window.location.assign(payload.auth_url);
    } catch (err) {
      toast.error(err.message || "Impossible de connecter YouTube.", { id: toastId });
    }
  };

  const handleYoutubeDisconnect = async () => {
    if (!userId) return;
    const toastId = toast.loading("Déconnexion YouTube...");
    try {
      const response = await fetch("/api/auth/youtube/disconnect", {
        method: "DELETE",
        headers: {
          "x-user-id": userId
        }
      });
      if (!response.ok) {
        const raw = await response.text();
        throw new Error(raw || `HTTP ${response.status}`);
      }
      toast.success("Chaîne YouTube déconnectée.", { id: toastId });
      await fetchYoutubeStatus();
    } catch (err) {
      toast.error(err.message || "Impossible de déconnecter YouTube.", { id: toastId });
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const status = params.get("youtube_oauth");
    if (!status) return;
    const message = params.get("youtube_message") || "";
    if (status === "success") {
      toast.success(message || "Chaîne YouTube connectée.");
    } else {
      toast.error(message || "Connexion YouTube échouée.");
    }
    params.delete("youtube_oauth");
    params.delete("youtube_message");
    const nextQuery = params.toString();
    const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ""}${window.location.hash || ""}`;
    window.history.replaceState({}, "", nextUrl);
  }, []);

  useEffect(() => {
    fetchFilms();
    fetchProfile();
    fetchUser();
    fetchYoutubeStatus();
  }, [userId]);

  const handleDelete = async (filmId) => {
    if (!filmId) return;
    if (!confirm("Supprimer ce film ?")) return;

    const toastId = toast.loading("Suppression en cours...");

    setError("");
    try {
      const response = await fetch(`/api/films/${filmId}`, {
        method: "DELETE",
        headers: { "x-user-id": userId || "" }
      });
      if (!response.ok) {
        const raw = await response.text();
        let payload = null;
        try {
          payload = raw ? JSON.parse(raw) : null;
        } catch {
          payload = null;
        }
        throw new Error(payload?.message || payload?.error || raw || `HTTP ${response.status}`);
      }

      setFilms((prev) => prev.filter((film) => film.id !== filmId));
      toast.success("Film supprimé ", { id: toastId });
    } catch (err) {
      const msg = err.message || "Erreur lors de la suppression";
      setError(msg);
      toast.error(`Erreur lors de la suppression (${msg})`, { id: toastId });
    }
  };


  const handleLogout = () => {
    localStorage.removeItem("marsai_user_id");
    localStorage.removeItem("marsai_user_role");
    navigate("/");
  };

  const handleProfileChange = (field, value) => {
    setProfile((prev) => ({ ...(prev || {}), [field]: value }));
  };

  const handleProfileSave = async () => {
    if (!userId || !profile) return;
    setProfileSaving(true);
    setProfileStatus("");

    const emailResult = emailUpdateSchema.safeParse({ email: userEmail });
    if (!emailResult.success) {
      setProfileStatus(emailResult.error.issues?.[0]?.message || "Email invalide");
      setProfileSaving(false);
      return;
    }

    const profileResult = profileUpdateSchema.safeParse({
      first_name: profile.first_name,
      last_name: profile.last_name,
      phone: profile.phone,
      country: profile.country,
      school: profile.school,
      social_links: profile.social_links,
      birth_date: normalizeDateInput(profile.birth_date),
      bio: profile.bio
    });

    if (!profileResult.success) {
      setProfileStatus(profileResult.error.issues?.[0]?.message || "Profil invalide");
      setProfileSaving(false);
      return;
    }

    const toastId = toast.loading("Mise à jour du profil...");
    const safeEmail = emailResult.data.email;
    const safeProfile = profileResult.data;

    try {
      if (safeEmail) {
        const emailResponse = await fetch(`/api/users/${encodeURIComponent(userId)}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": userId
          },
          body: JSON.stringify({ email: safeEmail })
        });
        if (!emailResponse.ok) {
          const raw = await emailResponse.text();
          throw new Error(raw || `HTTP ${emailResponse.status}`);
        }
      }

      const formData = new FormData();
      const appendIfPresent = (key, value) => {
        if (value === undefined || value === null || value === "") return;
        formData.append(key, value);
      };
      appendIfPresent("first_name", safeProfile.first_name);
      appendIfPresent("last_name", safeProfile.last_name);
      appendIfPresent("phone", safeProfile.phone);
      appendIfPresent("country", safeProfile.country);
      appendIfPresent("school", safeProfile.school);
      appendIfPresent("social_links", safeProfile.social_links);
      appendIfPresent("birth_date", safeProfile.birth_date);
      appendIfPresent("bio", safeProfile.bio);
      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const response = await fetch(
        `/api/director-profiles/${encodeURIComponent(userId)}`,
        {
          method: "PATCH",
          headers: {
            "x-user-id": userId
          },
          body: formData
        }
      );
      if (!response.ok) {
        const raw = await response.text();
        throw new Error(raw || `HTTP ${response.status}`);
      }
      const payload = await response.json();
      setProfile(payload || profile);
      setProfileStatus("Profil mis a jour.");
      toast.success("Profil mis à jour ", { id: toastId });
      setAvatarFile(null);
    } catch (err) {
      const msg = err.message || "Erreur mise a jour";
      setProfileStatus(msg);
      toast.error(`Erreur mise a jour (${msg})`, { id: toastId });
    } finally {
      setProfileSaving(false);
    }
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

  const profileInitials = useMemo(() => {
    const first = String(profile?.first_name || "").trim();
    const last = String(profile?.last_name || "").trim();
    const initials = `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
    return initials || "R";
  }, [profile]);

  const memberSince = useMemo(() => {
    const value = profile?.created_at || profile?.createdAt;
    if (!value) return "Date indisponible";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Date indisponible";
    return date.toLocaleDateString("fr-FR", {
      month: "long",
      year: "numeric",
    });
  }, [profile]);

  const viewsCount = useMemo(
    () =>
      films.reduce(
        (sum, film) =>
          sum +
          toSafeNumber(
            film.views_total ??
            film.total_views ??
            film.view_count ??
            film.views
          ),
        0
      ),
    [films]
  );
  const activeLang = (i18n.resolvedLanguage || i18n.language || "fr").split("-")[0];

  return (
    <>
<<<<<<< HEAD
      <div className="font-system min-h-screen selection:bg-t-info/30" style={{ backgroundColor: 'var(--theme-bg-deep)', color: 'var(--theme-text-primary)' }}>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#1C398E_0%,#59168B_50%,#000000_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#050505_0%,rgba(0,0,0,0)_100%)]" />
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-t-info/20 blur-[100px]" />
        <div className="pointer-events-none absolute left-[32%] -top-10 h-96 w-96 rounded-full bg-t-secondary/20 blur-[100px]" />
=======
      <div className="font-system min-h-screen bg-[#050505] text-slate-100 selection:bg-[#2B7FFF]/30">
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,#1C398E_0%,#59168B_50%,#000000_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#050505_0%,rgba(0,0,0,0)_100%)]" />
          <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#2B7FFF]/20 blur-[100px]" />
          <div className="pointer-events-none absolute left-[32%] -top-10 h-96 w-96 rounded-full bg-[#AD46FF]/20 blur-[100px]" />
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d

          <div className="relative flex w-full justify-center px-6 pb-10 pt-6">
            <div className="w-full max-w-[1160px]">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/70">
                  {t("espace realisateur / tableau de bord")}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full border border-white/20 bg-black/30 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/80 transition hover:border-[#2B7FFF] hover:text-white"
                >
                  {t("Deconnexion")}
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-full border border-white/20 bg-black/30 p-1">
                  {["fr", "en"].map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => i18n.changeLanguage(lang)}
                      className={`rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] transition ${
                        activeLang === lang
                          ? "bg-[#2B7FFF]/30 text-white"
                          : "text-white/70 hover:text-white hover:bg-white/10"
                      }`}
                      aria-pressed={activeLang === lang}
                      title={lang === "fr" ? "Français" : "English"}
                    >
                      {lang.toUpperCase()}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full border border-white/20 bg-black/30 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/80 transition hover:border-[#2B7FFF] hover:text-white"
                >
                  {t("Deconnexion")}
                </button>
              </div>
<<<<<<< HEAD
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-white/20 bg-black/30 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/80 transition hover:border-t-info hover:text-white"
              >
                {t("Deconnexion")}
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-end justify-between gap-8">
              <div className="flex items-center gap-6">
                <div className="relative h-32 w-32 shrink-0">
                  <div className="absolute inset-0 rounded-full bg-[linear-gradient(135deg,#2B7FFF_0%,#9810FA_100%)] opacity-50 blur-2xl" />
                  <div className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-t-bg-deep bg-t-bg">
                    {profile?.avatar_url ? (
                      <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-5xl font-black uppercase tracking-[-0.05em] text-white">
                        {profileInitials}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-4xl font-black uppercase tracking-[-0.05em] text-white">
                    {profile?.first_name || profile?.last_name ?
                      `${profile?.first_name ?? ""} ${profile?.last_name ?? ""}`.trim() :
                      t("REALISATEUR")}
                  </p>
                  <p className="mt-1 text-lg font-bold text-t-info">@realisateur</p>
                  <p className="mt-3 max-w-[520px] text-sm italic text-white/70">
                    {profile?.bio || t("Réalisateur passionné par l'IA et la création visuelle.")}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {youtubeStatus.connected ?
                  <button
                    type="button"
                    onClick={handleYoutubeDisconnect}
                    disabled={youtubeStatus.loading}
                    className="rounded-2xl border border-red-500/40 bg-red-950/20 px-6 py-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-red-200 transition hover:border-red-400 disabled:cursor-not-allowed disabled:opacity-50">
                    {youtubeStatus.loading ? "Chargement..." : "Deconnecter YouTube"}
                  </button> :
                  <button
                    type="button"
                    onClick={handleYoutubeConnect}
                    disabled={youtubeStatus.loading}
                    className="rounded-2xl border border-t-info bg-t-info/10 px-6 py-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-t-info-light transition hover:bg-t-info/20 disabled:cursor-not-allowed disabled:opacity-50">
                    {youtubeStatus.loading ? "Chargement..." : "Connecter YouTube"}
                  </button>
                }
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/FilmForm?user_id=${encodeURIComponent(userId || "")}`)
=======
            </div>

              <div className="mt-8 flex flex-wrap items-end justify-between gap-8">
                <div className="flex items-center gap-6">
                  <div className="relative h-32 w-32 shrink-0">
                    <div className="absolute inset-0 rounded-full bg-[linear-gradient(135deg,#2B7FFF_0%,#9810FA_100%)] opacity-50 blur-2xl" />
                    <div className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-[#050505] bg-[#111111]">
                      {profile?.avatar_url ? (
                        <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-5xl font-black uppercase tracking-[-0.05em] text-white">
                          {profileInitials}
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-4xl font-black uppercase tracking-[-0.05em] text-white">
                      {profile?.first_name || profile?.last_name ?
                        `${profile?.first_name ?? ""} ${profile?.last_name ?? ""}`.trim() :
                        t("REALISATEUR")}
                    </p>
                    <p className="mt-1 text-lg font-bold text-[#51A2FF]">@realisateur</p>
                    <p className="mt-3 max-w-[520px] text-sm italic text-white/70">
                      {profile?.bio || t("Réalisateur passionné par l'IA et la création visuelle.")}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  {youtubeStatus.connected ?
                    <button
                      type="button"
                      onClick={handleYoutubeDisconnect}
                      disabled={youtubeStatus.loading}
                      className="rounded-2xl border border-red-500/40 bg-red-950/20 px-6 py-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-red-200 transition hover:border-red-400 disabled:cursor-not-allowed disabled:opacity-50">
                      {youtubeStatus.loading ? "Chargement..." : "Deconnecter YouTube"}
                    </button> :
                    <button
                      type="button"
                      onClick={handleYoutubeConnect}
                      disabled={youtubeStatus.loading}
                      className="rounded-2xl border border-[#2B7FFF] bg-[#2B7FFF]/10 px-6 py-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#8BB8FF] transition hover:bg-[#2B7FFF]/20 disabled:cursor-not-allowed disabled:opacity-50">
                      {youtubeStatus.loading ? "Chargement..." : "Connecter YouTube"}
                    </button>
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                  }
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/FilmForm?user_id=${encodeURIComponent(userId || "")}`)
                    }
                    className="rounded-2xl bg-white px-6 py-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-black shadow-[0_20px_25px_-5px_rgba(0,0,0,0.15)] transition hover:bg-white/90"
                  >
                    {t("Soumettre un film")}
                  </button>
                  <Link
                    to={`/director/notifications?user_id=${encodeURIComponent(userId || "")}`}
                    className="rounded-2xl border border-white/20 bg-white/5 px-6 py-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-white/80 transition hover:border-white/40 hover:text-white"
                  >
                    {t("Notifications")}
                  </Link>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-4 text-[11px] font-bold uppercase tracking-[0.16em] text-white/45">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2">
                  <MapPin size={14} className="text-[#2B7FFF]" />
                  {profile?.country || t("Pays non renseigne")}
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2">
                  <CalendarDays size={14} className="text-[#AD46FF]" />
                  {t("Depuis")} {memberSince}
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${youtubeStatus.connected ? "bg-emerald-400" : "bg-slate-500"}`} />
                  {youtubeStatus.connected ?
                    `YouTube: ${youtubeStatus.channelTitle || "connecte"}` :
                    "YouTube: non connecte"
                  }
                </div>
              </div>
            
          </div>
        </section>

        <section className="flex w-full justify-center bg-transparent px-6 py-12">
          <div className="flex w-full max-w-[1160px] flex-col gap-9">
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="relative overflow-hidden rounded-[32px] border border-[#2B7FFF]/25 bg-[linear-gradient(135deg,rgba(21,93,252,0.2)_0%,rgba(28,57,142,0.1)_100%)] px-8 py-8 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)]">
                <Film className="h-6 w-6 text-[#51A2FF]" />
                <div className="mt-6 text-4xl font-black tracking-[-0.06em] text-white">
                  {formatCompact(films.length)}
                </div>
                <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                  {t("Films publies")}
                </div>
              </div>

              <Link
                to={`/FilmForm?user_id=${encodeURIComponent(userId || "")}`}
                className="group relative overflow-hidden rounded-[32px] border border-[#F6339A]/25 bg-[linear-gradient(135deg,rgba(230,0,118,0.2)_0%,rgba(134,16,67,0.1)_100%)] px-8 py-8 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)] transition hover:border-[#FB64B6]/60"
              >
                <Clapperboard className="h-6 w-6 text-[#FB64B6]" />
                <div className="mt-6 text-2xl font-black uppercase tracking-[-0.03em] text-white sm:text-3xl">
                  {t("Soumettre un film")}
<<<<<<< HEAD
                </button>
                <Link
                  to={`/director/notifications?user_id=${encodeURIComponent(userId || "")}`}
                  className="rounded-2xl border border-white/20 bg-white/5 px-6 py-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-white/80 transition hover:border-white/40 hover:text-white"
                >
                  {t("Notifications")}
                </Link>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-4 text-[11px] font-bold uppercase tracking-[0.16em] text-white/45">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2">
                <MapPin size={14} className="text-t-info" />
                {profile?.country || t("Pays non renseigne")}
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2">
                <CalendarDays size={14} className="text-t-secondary" />
                {t("Depuis")} {memberSince}
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2">
                <span className={`h-2.5 w-2.5 rounded-full ${youtubeStatus.connected ? "bg-emerald-400" : "bg-slate-500"}`} />
                {youtubeStatus.connected ?
                  `YouTube: ${youtubeStatus.channelTitle || "connecte"}` :
                  "YouTube: non connecte"
                }
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="flex w-full justify-center bg-transparent px-6 py-12">
        <div className="flex w-full max-w-[1160px] flex-col gap-9">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="relative overflow-hidden rounded-[32px] border border-t-info/25 bg-[linear-gradient(135deg,rgba(21,93,252,0.2)_0%,rgba(28,57,142,0.1)_100%)] px-8 py-8 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)]">
              <Film className="h-6 w-6 text-t-info" />
              <div className="mt-6 text-4xl font-black tracking-[-0.06em] text-white">
                {formatCompact(films.length)}
              </div>
              <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                {t("Films publies")}
              </div>
            </div>

            <Link
              to={`/FilmForm?user_id=${encodeURIComponent(userId || "")}`}
              className="group relative overflow-hidden rounded-[32px] border border-pink-500/25 bg-[linear-gradient(135deg,rgba(230,0,118,0.2)_0%,rgba(134,16,67,0.1)_100%)] px-8 py-8 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)] transition hover:border-pink-400/60"
            >
              <Clapperboard className="h-6 w-6 text-pink-400" />
              <div className="mt-6 text-2xl font-black uppercase tracking-[-0.03em] text-white sm:text-3xl">
                {t("Soumettre un film")}
              </div>
              <div className="mt-3 inline-flex items-center rounded-full border border-white/20 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/90 transition group-hover:border-white/40">
                {t("Ouvrir le formulaire")}
              </div>
            </Link>

            <div className="relative overflow-hidden rounded-[32px] border border-t-secondary/25 bg-[linear-gradient(135deg,rgba(152,16,250,0.2)_0%,rgba(89,22,139,0.1)_100%)] px-8 py-8 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)]">
              <Eye className="h-6 w-6 text-t-secondary" />
              <div className="mt-6 text-4xl font-black tracking-[-0.06em] text-white">
                {formatCompact(viewsCount)}
              </div>
              <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                {t("Vues totales")}
              </div>
            </div>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-white/[0.03] px-6 py-4">
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
              {t("Derniere mise a jour")}
            </div>
            <div className="mt-1 text-lg font-bold uppercase text-white">
              {formatDate(latestUpdate)}
            </div>
          </div>

          <section className="-mt-1 rounded-[24px] border border-white/10 bg-t-bg px-10 py-10 shadow-[0_4px_10px_rgba(0,0,0,0.05)] sm:-mt-2">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                  {t("Notifications")}
                </div>
                <h2 className="mt-2 text-2xl font-extrabold uppercase text-white">
                  {t("Alertes & suivis")}
                </h2>
                <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-t-text-sub">
                  {unreadCount} {t("non lues")}
=======
                </div>
                <div className="mt-3 inline-flex items-center rounded-full border border-white/20 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/90 transition group-hover:border-white/40">
                  {t("Ouvrir le formulaire")}
                </div>
              </Link>

              <div className="relative overflow-hidden rounded-[32px] border border-[#AD46FF]/25 bg-[linear-gradient(135deg,rgba(152,16,250,0.2)_0%,rgba(89,22,139,0.1)_100%)] px-8 py-8 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)]">
                <Eye className="h-6 w-6 text-[#C27AFF]" />
                <div className="mt-6 text-4xl font-black tracking-[-0.06em] text-white">
                  {formatCompact(viewsCount)}
                </div>
                <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                  {t("Vues totales")}
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                </div>
              </div>
            </div>

            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] px-6 py-4">
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
                {t("Derniere mise a jour")}
              </div>
              <div className="mt-1 text-lg font-bold uppercase text-white">
                {formatDate(latestUpdate)}
              </div>
            </div>

            <section className="-mt-1 rounded-[24px] border border-white/10 bg-[#0f0f10] px-10 py-10 shadow-[0_4px_10px_rgba(0,0,0,0.05)] sm:-mt-2">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-300">
                    {t("Notifications")}
                  </div>
                  <h2 className="mt-2 text-2xl font-extrabold uppercase text-white">
                    {t("Alertes & suivis")}
                  </h2>
                  <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-300">
                    {unreadCount} {t("non lues")}
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={markAllRead}
<<<<<<< HEAD
                    className="rounded-full border border-white/20 px-5 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-t-text transition hover:border-t-info hover:text-t-info-light">
                  {t("Tout marquer lu")}
                
=======
                    className="rounded-full border border-white/20 px-5 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-200 transition hover:border-[#2B7FFF] hover:text-[#8BB8FF]">
                    {t("Tout marquer lu")}

>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                  </button>
                  <Link
                    to={`/director/notifications?user_id=${encodeURIComponent(
                      userId || ""
                    )}`}
                    className="rounded-full bg-[linear-gradient(135deg,#2B7FFF_0%,#9810FA_100%)] px-5 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white">
                    {t("Voir toutes")}

                  </Link>
                </div>
              </div>

<<<<<<< HEAD
            <div className="mt-6 space-y-4">
              {notificationsLoading ?
                <div className="rounded-2xl border border-dashed border-white/20 px-5 py-6 text-sm text-t-text-sub">
                  {t("Chargement des notifications...")}
                </div> :
                null}
=======
              <div className="mt-6 space-y-4">
                {notificationsLoading ?
                  <div className="rounded-2xl border border-dashed border-white/20 px-5 py-6 text-sm text-slate-300">
                    {t("Chargement des notifications...")}
                  </div> :
                  null}
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d

                {notificationsError ?
                  <div className="rounded-2xl border border-red-500/40 bg-red-950/20 px-5 py-6 text-sm text-red-200">
                    {notificationsError}
                  </div> :
                  null}

<<<<<<< HEAD
              {!notificationsLoading &&
                !notificationsError &&
                notifications.length === 0 ?
                <div className="rounded-2xl border border-dashed border-white/20 px-5 py-6 text-sm text-t-text-sub">
                  {t("Aucune notification pour le moment.")}
                </div> :
                null}
=======
                {!notificationsLoading &&
                  !notificationsError &&
                  notifications.length === 0 ?
                  <div className="rounded-2xl border border-dashed border-white/20 px-5 py-6 text-sm text-slate-300">
                    {t("Aucune notification pour le moment.")}
                  </div> :
                  null}
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d

                {notifications.slice(0, 3).map((notif) => {
                  const meta = TYPE_META[notif.type] || TYPE_META.INFO;
                  const isRead = Boolean(notif.read_at);
                  return (
                    <div
                      key={notif.id}
                      className={`flex flex-col gap-4 rounded-2xl border ${meta.border} bg-t-bg px-5 py-5 shadow-[0_6px_16px_rgba(0,0,0,0.25)]`}>

                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] ${meta.badge}`}>

<<<<<<< HEAD
                          {meta.label}
                        </span>
                        <span
                            className={`text-[10px] font-extrabold uppercase tracking-[0.18em] ${
                            isRead ? "text-t-text-sub" : "text-t-info-light"}`
=======
                            {meta.label}
                          </span>
                          <span
                            className={`text-[10px] font-extrabold uppercase tracking-[0.18em] ${isRead ? "text-slate-400" : "text-[#8BB8FF]"}`
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                            }>

                            {isRead ? t("Lu") : t("Nouveau")}
                          </span>
                        </div>
                        <span className="text-xs text-slate-300">
                          {formatDateTime(notif.created_at)}
                        </span>
                      </div>
<<<<<<< HEAD
                      <span className="text-xs text-t-text-sub">
                        {formatDateTime(notif.created_at)}
                      </span>
                    </div>
                    <div>
                      <div className="text-base font-semibold text-white">
                        {notif.title}
                      </div>
                      <p className="mt-2 text-sm text-t-text-sub">
                        {notif.content}
                      </p>
                    </div>
                    {!isRead ?
                      <div>
                        <button
                          type="button"
                          onClick={() => markRead(notif.id)}
                          className="rounded-full border border-white/20 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-t-text transition hover:border-t-info hover:text-t-info-light">
                          {t("Marquer comme lu")}
                        
                        </button>
                      </div> :
                      null}
                  </div>);

                })}
            </div>
          </section>

          <section className="rounded-[24px] border border-white/10 bg-t-bg px-10 py-10 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-lg font-extrabold uppercase tracking-[0.16em] text-white">
                {t("Mes projets en competition")}
              </h2>
              <div className="rounded-[16px] bg-white/5 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-t-text-sub">
                {t("Les projets valides ne peuvent plus etre modifies.")}
=======
                      <div>
                        <div className="text-base font-semibold text-white">
                          {notif.title}
                        </div>
                        <p className="mt-2 text-sm text-slate-300">
                          {notif.content}
                        </p>
                      </div>
                      {!isRead ?
                        <div>
                          <button
                            type="button"
                            onClick={() => markRead(notif.id)}
                            className="rounded-full border border-white/20 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-200 transition hover:border-[#2B7FFF] hover:text-[#8BB8FF]">
                            {t("Marquer comme lu")}

                          </button>
                        </div> :
                        null}
                    </div>);

                })}
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
              </div>
            </section>

<<<<<<< HEAD
            {loading ?
              <div className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-t-text-sub">
                {t("Chargement...")}
              </div> :
              null}

            {error ?
              <div className="mt-6 rounded-2xl border border-red-500/40 bg-red-950/20 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-red-200">
                {error}
              </div> :
              null}

            <div className="mt-8 space-y-6">
              {!films.length && !loading ?
                <div className="rounded-2xl border border-dashed border-white/20 px-5 py-6 text-sm text-t-text-sub">
                  {t("Aucun film soumis pour le moment.")}
=======
            <section className="rounded-[24px] border border-white/10 bg-[#0f0f10] px-10 py-10 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-lg font-extrabold uppercase tracking-[0.16em] text-white">
                  {t("Mes projets en competition")}
                </h2>
                <div className="rounded-[16px] bg-white/5 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-300">
                  {t("Les projets valides ne peuvent plus etre modifies.")}
                </div>
              </div>

              {loading ?
                <div className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  {t("Chargement...")}
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                </div> :
                null}

              {error ?
                <div className="mt-6 rounded-2xl border border-red-500/40 bg-red-950/20 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-red-200">
                  {error}
                </div> :
                null}

              <div className="mt-8 space-y-6">
                {!films.length && !loading ?
                  <div className="rounded-2xl border border-dashed border-white/20 px-5 py-6 text-sm text-slate-400">
                    {t("Aucun film soumis pour le moment.")}
                  </div> :
                  null}

                {films.map((film) => {
                  const status = normalizeStatus(film.selection_status);
                  const isSelected = SELECTED_STATUSES.has(status);
                  const isRefused = REFUSED_STATUSES.has(status);
                  const badgeTone = isSelected ?
                    "bg-[#EBFDF5] text-[#069668] border-[#D3F9E8]" :
                    isRefused ?
                      "bg-[#FFF1F2] text-[#E11D47] border-[#FFC8CE]" :
                      "bg-[#FFFBEB] text-[#D97707] border-[#FEF3C7]";
                  const badgeLabel = isSelected ?
                    "valide" :
                    isRefused ?
                      "rejete" :
                      "en attente";

                  const tools = String(film.ai_tool_name || "").
                    split(",").
                    map((tool) => tool.trim()).
                    filter(Boolean);

                  return (
                    <div
                      key={film.id}
                      className="flex flex-wrap items-center justify-between gap-6 rounded-[24px] border border-white/10 bg-t-bg px-6 py-5 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">

                      <div className="flex flex-wrap items-center gap-8">
                        <div className="h-[150px] w-[253px] overflow-hidden rounded-[20px] bg-white/10">
                          {film.poster_url ?
                            <img
                              src={film.poster_url}
                              alt=""
                              className="h-full w-full object-cover" /> :

                            null}
                        </div>
<<<<<<< HEAD
                        <div className="flex flex-wrap gap-2">
                          {tools.length ?
                            tools.map((tool) =>
                            <span
                              key={tool}
                              className="rounded-full bg-white/5 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-t-text-sub">
=======
                        <div className="space-y-3">
                          <div className="text-2xl font-extrabold uppercase text-white">
                            {film.title || t("Film sans titre")}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {tools.length ?
                              tools.map((tool) =>
                                <span
                                  key={tool}
                                  className="rounded-full bg-white/5 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-slate-300">
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d

                                  {tool}
                                </span>
                              ) :

                              <span className="rounded-full bg-white/5 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-slate-300">
                                {t("sans outils")}
                              </span>
<<<<<<< HEAD
                            ) :

                            <span className="rounded-full bg-white/5 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-t-text-sub">
                              {t("sans outils")}
                            </span>
                            }
                        </div>
                        <div className="text-xs font-extrabold uppercase tracking-[0.05em] text-t-text-sub">
                          {t("Soumis le")} {formatDate(film.created_at)}
=======
                            }
                          </div>
                          <div className="text-xs font-extrabold uppercase tracking-[0.05em] text-slate-300">
                            {t("Soumis le")} {formatDate(film.created_at)}
                          </div>
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <span
                          className={`rounded-full border px-5 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] ${badgeTone}`}>

                          {badgeLabel}
                        </span>
                        <div className="flex flex-col gap-2">
                          <Link
                            to={`/FilmForm?film_id=${film.id}&user_id=${encodeURIComponent(
                              userId || ""
                            )}`}
<<<<<<< HEAD
                            className="rounded-full border border-t-info px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-t-info-light transition hover:bg-t-info/10">
                          {t("Modifier")}
                        
=======
                            className="rounded-full border border-[#2B7FFF] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#8BB8FF] transition hover:bg-[#2B7FFF]/10">
                            {t("Modifier")}

>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(film.id)}
                            className="rounded-full border border-red-500/40 bg-red-950/20 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-red-200">
                            {t("Supprimer")}

                          </button>
                        </div>
                      </div>
                    </div>);

                })}
              </div>
            </section>

<<<<<<< HEAD
          <section className="rounded-[24px] border border-white/10 bg-t-bg px-10 py-10 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
=======
            <section className="rounded-[24px] border border-white/10 bg-[#0f0f10] px-10 py-10 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-6">
                  <div className="h-16 w-16 overflow-hidden rounded-2xl bg-white/10">
                    {profile?.avatar_url ?
                      <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" /> :
                      null}
                  </div>
<<<<<<< HEAD
                  <label className="mt-2 inline-flex cursor-pointer rounded-[16px] bg-white/5 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-t-text-sub">
                    {t("Modifier ma photo de profil")}
                    <input
=======
                  <div>
                    <div className="text-3xl font-extrabold uppercase text-white">
                      {t("Mon profil realisateur")}
                    </div>
                    <label className="mt-2 inline-flex cursor-pointer rounded-[16px] bg-white/5 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-300">
                      {t("Modifier ma photo de profil")}
                      <input
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(event) => {
                          const file = event.target.files?.[0] || null;
                          setAvatarFile(file);
                        }} />

                    </label>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleProfileSave}
                  disabled={profileSaving || !profile}
                  className="rounded-[16px] bg-[linear-gradient(135deg,#2B7FFF_0%,#9810FA_100%)] px-6 py-3 text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-[0_2px_4px_rgba(0,0,0,0.25)]">

                  {profileSaving ? t("Mise a jour...") : t("Mettre a jour")}
                </button>
              </div>

<<<<<<< HEAD
            {profileStatus ?
              <div className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-t-text-sub">
                {profileStatus}
              </div> :
              null}

            <div className="mt-8 space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                    {t("Nom*")}
                  </label>
                  <input
=======
              {profileStatus ?
                <div className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-slate-300">
                  {profileStatus}
                </div> :
                null}

              <div className="mt-8 space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-300">
                      {t("Nom*")}
                    </label>
                    <input
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                      type="text"
                      value={profile?.last_name ?? ""}
                      onChange={(event) => handleProfileChange("last_name", event.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-white focus:outline-none" />

<<<<<<< HEAD
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                    {t("Prenom*")}
                  </label>
                  <input
=======
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-300">
                      {t("Prenom*")}
                    </label>
                    <input
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                      type="text"
                      value={profile?.first_name ?? ""}
                      onChange={(event) => handleProfileChange("first_name", event.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-white focus:outline-none" />

                  </div>
                </div>

<<<<<<< HEAD
              <div className="grid gap-6 md:grid-cols-3">
                <div className="space-y-2">
                  <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                    {t("Email*")}
                  </label>
                  <input
=======
                <div className="grid gap-6 md:grid-cols-3">
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-300">
                      {t("Email*")}
                    </label>
                    <input
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                      type="email"
                      value={userEmail}
                      onChange={(event) => setUserEmail(event.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-white focus:outline-none" />

                  </div>
                </div>
                <div className="grid gap-6 md:grid-cols-3">
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-300">
                      N° Téléphone*
                    </label>
                    <input
                      type="tel"
                      value={profile?.phone ?? ""}
                      onChange={(event) => handleProfileChange("phone", event.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
<<<<<<< HEAD
                  <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                    N° Téléphone*
                  </label>
                  <input
                    type="tel"
                    value={profile?.phone ?? ""}
                    onChange={(event) => handleProfileChange("phone", event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                  {t("Date de naissance*")}
                </label>
                <input
=======
                  <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-300">
                    {t("Date de naissance*")}
                  </label>
                  <input
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                    type="date"
                    value={
                      profile?.birth_date ?
                        new Date(profile.birth_date).toISOString().slice(0, 10) :
                        ""
                    }
                    onChange={(event) => handleProfileChange("birth_date", event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-white focus:outline-none" />

                </div>

<<<<<<< HEAD
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                  {t("Pays*")}
                </label>
                <input
                    type="text"
=======
                <div className="space-y-2">
                  <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-300">
                    {t("Pays*")}
                  </label>
                  <select
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                    value={profile?.country ?? ""}
                    onChange={(event) => handleProfileChange("country", event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white focus:outline-none"
                  >
                    <option value="" className="bg-[#0a0d16] text-slate-400">
                      {t("Sélectionnez un pays")}
                    </option>
                    {countryOptionsForField.map((country) => (
                      <option key={country.code} value={country.value} className="bg-[#0a0d16] text-white">
                        {country.label}
                      </option>
                    ))}
                  </select>

                </div>

<<<<<<< HEAD
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                  {t("Ecole / formation*")}
                </label>
                <input
=======
                <div className="space-y-2">
                  <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-300">
                    {t("Ecole / formation*")}
                  </label>
                  <input
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                    type="text"
                    value={profile?.school ?? ""}
                    onChange={(event) => handleProfileChange("school", event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-white focus:outline-none" />

                </div>

<<<<<<< HEAD
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                  {t("Ma biographie*")}
                </label>
                <textarea
=======
                <div className="space-y-2">
                  <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-300">
                    {t("Ma biographie*")}
                  </label>
                  <textarea
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                    rows={4}
                    value={profile?.bio ?? ""}
                    onChange={(event) => handleProfileChange("bio", event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white focus:outline-none" />

                </div>
              </div>
            </section>
          </div>
        </section>
      </div>
      <NotificationToasts toasts={notificationToasts} onDismiss={dismissToast} />
    </>);

}
