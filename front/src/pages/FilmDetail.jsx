import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, Link } from "react-router";
import { Play, Share2, ArrowLeft, Cpu, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import Footer from "../component/layout/Footer";
import {
  buildVideoCandidates,
  extractYouTubeVideoId,
  isSelectedFilm,
  normalizeMediaUrl,
  toCompetitionFilm,
} from "../utils/competitionFilms";

import YoutubeShare from "../component/sharedComponent/YoutubeShare.jsx";
let youtubeIframeApiPromise = null;

const loadYoutubeIframeApi = () => {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeIframeApiPromise) return youtubeIframeApiPromise;

  youtubeIframeApiPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    const previousReady = window.onYouTubeIframeAPIReady;

    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousReady === "function") previousReady();
      resolve(window.YT || null);
    };

    if (existingScript) return;

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => {
      youtubeIframeApiPromise = null;
      reject(new Error("YouTube Iframe API failed to load."));
    };
    document.head.appendChild(script);
  });

  return youtubeIframeApiPromise;
};

const isAnyFullscreenActive = () => {
  if (typeof document === "undefined") return false;
  return Boolean(
    document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
  );
};

const fallbackDirectorProfile = {
  bio: "Profil réalisateur non renseigné.",
  avatar_url: "",
  first_name: "",
  last_name: "",
  country: "",
  school: "",
  phone: "",
  birth_date: "",
  social_links: "",
};

const formatProfileDate = (value) => {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const requestFullscreenSafely = async (element) => {
  if (!element) return false;

  const candidate =
    element.requestFullscreen ||
    element.webkitRequestFullscreen ||
    element.mozRequestFullScreen ||
    element.msRequestFullscreen;

  if (!candidate) return false;

  try {
    await candidate.call(element);
    return true;
  } catch {
    return false;
  }
};

export default function FilmDetail() {
  const { t, i18n } = useTranslation();
  const uiLang = i18n.resolvedLanguage || i18n.language || "fr";
  const { id } = useParams();
  const [film, setFilm] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [directorProfile, setDirectorProfile] = useState(fallbackDirectorProfile);
  const [translatedDirectorBio, setTranslatedDirectorBio] = useState("");
  const [showDirectorDetails, setShowDirectorDetails] = useState(false);
  const [showSharePanel, setShowSharePanel] = useState(false);
  const [manualLaunchCount, setManualLaunchCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const filmId = Number.parseInt(id, 10);
  const playerSectionRef = useRef(null);
  const html5VideoRef = useRef(null);
  const youtubeIframeRef = useRef(null);
  const youtubePlayerRef = useRef(null);
  const bioTranslationCacheRef = useRef(new Map());
  const pageOrigin = typeof window !== "undefined" ? window.location.origin : "";
  const youtubePlayerElementId = useMemo(
    () => `film-detail-youtube-player-${Number.isFinite(filmId) ? filmId : "unknown"}`,
    [filmId]
  );

  useEffect(() => {
    const controller = new AbortController();

    const loadFilm = async () => {
      setLoading(true);
      setError("");
      setFilm(null);
      setSuggestions([]);
      setDirectorProfile(fallbackDirectorProfile);
      setTranslatedDirectorBio("");
      setShowDirectorDetails(false);
      setShowSharePanel(false);
      setManualLaunchCount(0);

      try {
        const [filmResponse, selectedResponse] = await Promise.all([
          fetch(`/api/films/${encodeURIComponent(id)}`, { signal: controller.signal }),
          fetch("/api/films/selected", { signal: controller.signal }),
        ]);

        if (!filmResponse.ok) {
          throw new Error("Film introuvable");
        }

        const rawFilm = await filmResponse.json();
        if (!isSelectedFilm(rawFilm)) {
          throw new Error("Ce film ne fait pas partie de la sélection officielle.");
        }

        const mappedFilm = toCompetitionFilm(rawFilm, { lang: uiLang });
        setFilm(mappedFilm);

        if (selectedResponse.ok) {
          const selectedPayload = await selectedResponse.json();
          const selectedItems = Array.isArray(selectedPayload)
            ? selectedPayload
            : selectedPayload.items || [];

          const currentDirectorId = Number(rawFilm.user_id || rawFilm.director_id || 0);
          const candidatePool = selectedItems.filter(
            (candidate) => Number(candidate?.id) !== Number(rawFilm.id)
          );

          const sameDirectorItems = Number.isFinite(currentDirectorId) && currentDirectorId > 0
            ? candidatePool.filter((candidate) => {
                const candidateDirectorId = Number(candidate?.user_id || candidate?.director_id || 0);
                return candidateDirectorId === currentDirectorId;
              })
            : [];

          const otherItems = candidatePool.filter((candidate) => {
            const candidateDirectorId = Number(candidate?.user_id || candidate?.director_id || 0);
            return candidateDirectorId !== currentDirectorId;
          });

          const mappedSuggestions = [...sameDirectorItems, ...otherItems]
            .map((candidate) => toCompetitionFilm(candidate, { lang: uiLang }))
            .slice(0, 3);

          setSuggestions(mappedSuggestions);
        }

        const directorId = rawFilm.user_id || rawFilm.director_id;
        if (directorId) {
          const profileResponse = await fetch(
            `/api/director-profiles/${encodeURIComponent(directorId)}`,
            { signal: controller.signal }
          );
          if (profileResponse.ok) {
            const profilePayload = await profileResponse.json();
            setDirectorProfile({
              bio: profilePayload?.bio || fallbackDirectorProfile.bio,
              avatar_url: normalizeMediaUrl(profilePayload?.avatar_url || ""),
              first_name: profilePayload?.first_name || "",
              last_name: profilePayload?.last_name || "",
              country: profilePayload?.country || "",
              school: profilePayload?.school || "",
              phone: profilePayload?.phone || "",
              birth_date: profilePayload?.birth_date || "",
              social_links: profilePayload?.social_links || "",
            });
          }
        }
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Erreur lors du chargement du film.");
      } finally {
        setLoading(false);
      }
    };

    loadFilm();
    window.scrollTo(0, 0);
    return () => controller.abort();
  }, [id, uiLang]);

  const videoCandidates = useMemo(() => buildVideoCandidates(film), [film]);
  const primaryVideoSource = videoCandidates[0] || "";
  const youtubeVideoId = useMemo(
    () => extractYouTubeVideoId(primaryVideoSource),
    [primaryVideoSource]
  );
  const youtubeEmbedParams = useMemo(() => {
    if (!youtubeVideoId) return "";
    const params = new URLSearchParams({
      autoplay: manualLaunchCount > 0 ? "1" : "0",
      // Keep muted for autoplay fallback reliability; we unmute via API on manual launch.
      mute: "1",
      rel: "0",
      playsinline: "1",
      fs: "1",
      controls: "1",
      modestbranding: "1",
      iv_load_policy: "3",
      loop: "1",
      playlist: youtubeVideoId,
      enablejsapi: "1",
      launch: String(manualLaunchCount),
    });
    if (pageOrigin) {
      params.set("origin", pageOrigin);
    }
    return params.toString();
  }, [manualLaunchCount, pageOrigin, youtubeVideoId]);
  const youtubeEmbedUrl = youtubeVideoId
    ? `https://www.youtube-nocookie.com/embed/${youtubeVideoId}?${youtubeEmbedParams}`
    : "";
  const directorBioSource = useMemo(
    () => String(directorProfile.bio || film?.directorProfile?.bio || "").trim(),
    [directorProfile.bio, film?.directorProfile?.bio]
  );

  const requestYoutubeFullscreen = useCallback(async () => {
    if (isAnyFullscreenActive()) return true;

    // Fullscreen on iframe so YouTube's own exit-fullscreen button keeps working.
    const fullscreenDone = await requestFullscreenSafely(youtubeIframeRef.current);
    return fullscreenDone;
  }, []);

  const requestHtml5Fullscreen = useCallback(async () => {
    if (isAnyFullscreenActive()) return true;

    let fullscreenDone = await requestFullscreenSafely(html5VideoRef.current);
    if (!fullscreenDone) {
      fullscreenDone = await requestFullscreenSafely(playerSectionRef.current);
    }
    return fullscreenDone;
  }, []);

  const playYoutubeFromButton = useCallback(() => {
    const player = youtubePlayerRef.current;
    if (!player) return false;

    try {
      if (typeof player.playVideo === "function") {
        player.playVideo();
      }
      if (typeof player.unMute === "function") {
        player.unMute();
      }
      return true;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    if (!youtubeVideoId || !youtubeEmbedUrl || typeof window === "undefined") return undefined;

    let cancelled = false;

    const setupYoutubePlayer = async () => {
      try {
        const YT = await loadYoutubeIframeApi();
        if (cancelled || !YT?.Player || !youtubeIframeRef.current) return;

        if (youtubePlayerRef.current?.destroy) {
          try {
            youtubePlayerRef.current.destroy();
          } catch {
            // ignore destroy errors
          }
        }

        youtubePlayerRef.current = new YT.Player(youtubePlayerElementId);
      } catch {
        // ignore API setup failures; manual launch still works
      }
    };

    setupYoutubePlayer();

    return () => {
      cancelled = true;
      if (youtubePlayerRef.current?.destroy) {
        try {
          youtubePlayerRef.current.destroy();
        } catch {
          // ignore destroy errors
        }
      }
      youtubePlayerRef.current = null;
    };
  }, [youtubeEmbedUrl, youtubePlayerElementId, youtubeVideoId]);

  useEffect(() => {
    const activeLang = String(uiLang || "fr").toLowerCase();
    if (!activeLang.startsWith("en")) {
      setTranslatedDirectorBio("");
      return;
    }

    if (!directorBioSource || directorBioSource === "Director profile not provided.") {
      setTranslatedDirectorBio("");
      return;
    }

    const cacheKey = `en:${directorBioSource}`;
    const cached = bioTranslationCacheRef.current.get(cacheKey);
    if (cached) {
      setTranslatedDirectorBio(cached);
      return;
    }
    setTranslatedDirectorBio("");

    let cancelled = false;
    const controller = new AbortController();

    const translateBio = async () => {
      try {
        const response = await fetch("/api/translate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          signal: controller.signal,
          body: JSON.stringify({
            text: directorBioSource,
            from: "fr",
            to: "en",
          }),
        });
        const payload = await response.json().catch(() => null);
        const translated = String(payload?.translated_text || "").trim();
        if (!response.ok || !translated) {
          throw new Error(payload?.message || `HTTP ${response.status}`);
        }
        if (cancelled) return;

        bioTranslationCacheRef.current.set(cacheKey, translated);
        if (bioTranslationCacheRef.current.size > 200) {
          const oldestKey = bioTranslationCacheRef.current.keys().next().value;
          if (oldestKey) {
            bioTranslationCacheRef.current.delete(oldestKey);
          }
        }
        setTranslatedDirectorBio(translated);
      } catch (error) {
        if (error?.name === "AbortError" || cancelled) return;
        setTranslatedDirectorBio("");
      }
    };

    translateBio();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [directorBioSource, uiLang]);

  const handleShare = () => {
    setShowSharePanel((previous) => !previous);
  };

  const handleLaunchFilm = async () => {
    if (!primaryVideoSource) return;

    playerSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    if (youtubeVideoId) {
      await requestYoutubeFullscreen();
      const started = playYoutubeFromButton();
      if (!started) {
        // Fallback for first click before API/player is ready.
        setManualLaunchCount((previous) => previous + 1);
      }
      return;
    }

    const videoElement = html5VideoRef.current;
    if (!videoElement) return;

    const fullscreenDone = await requestHtml5Fullscreen();

    try {
      videoElement.currentTime = 0;
    } catch {
      // Ignore currentTime failures.
    }

    try {
      videoElement.muted = false;
      await videoElement.play();
    } catch {
      try {
        await videoElement.play();
      } catch {
        // Ignore autoplay restrictions.
      }
    }

    if (!fullscreenDone && typeof videoElement.webkitEnterFullscreen === "function") {
      try {
        videoElement.webkitEnterFullscreen();
      } catch {
        // Ignore unsupported fullscreen fallback.
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--theme-bg-deep)', color: 'var(--theme-text-primary)' }}>
        Chargement du film...
      </div>
    );
  }

  if (!film || error || !Number.isFinite(filmId)) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6" style={{ backgroundColor: 'var(--theme-bg-deep)', color: 'var(--theme-text-primary)' }}>
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Film introuvable</h1>
          {error ? <p className="text-t-text-sub mb-6">{error}</p> : null}
          <Link to="/films" className="text-orange-500 hover:underline">
            Retour au catalogue
          </Link>
        </div>
      </div>
    );
  }

  const directorName = film.directorName;
  const directorAvatar = directorProfile.avatar_url || "";
  const directorBio = translatedDirectorBio || directorBioSource;
  const directorInitial = directorName.charAt(0).toUpperCase();
  const directorBirthDateLabel = formatProfileDate(directorProfile.birth_date);
  const directorSocialLinks = String(directorProfile.social_links || "").trim();

  return (
    <div className="min-h-screen font-sans" style={{ backgroundColor: 'var(--theme-bg-deep)', color: 'var(--theme-text-primary)' }}>
      <div
        ref={playerSectionRef}
        className="relative w-full h-[60vh] md:h-[80vh] bg-black"
        >
        {youtubeEmbedUrl ? (
          <iframe
            id={youtubePlayerElementId}
            ref={youtubeIframeRef}
            src={youtubeEmbedUrl}
            title={film.title}
            className="w-full h-full object-cover"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
          />
        ) : primaryVideoSource ? (
          <video
            ref={html5VideoRef}
            src={primaryVideoSource}
            className="w-full h-full object-cover opacity-80"
            autoPlay
            muted
            controls
            playsInline
          />
        ) : (
          <div className="w-full h-full grid place-items-center text-t-text-sub px-6 text-center">
            Cette vidéo n'est pas disponible pour le moment.
          </div>
        )}

        {!youtubeEmbedUrl ? (
          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-t-bg-deep via-transparent to-transparent" />
        ) : null}

        <Link
          to="/films"
          className="absolute top-24 left-6 z-20 flex items-center gap-2 px-4 py-2 rounded-full bg-black/50 backdrop-blur hover:bg-white/10 transition-colors border border-white/10 text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Retour
        </Link>
        {showSharePanel ? (
          <div className="absolute inset-0 z-30 flex items-center justify-center px-4 py-6">
            <div
              id="film-share-panel"
              className="w-full max-w-[380px] max-h-[calc(100%-3rem)] overflow-y-auto"
            >
              <YoutubeShare film={film} onClose={() => setShowSharePanel(false)} />
            </div>
          </div>
        ) : null}

      </div>

      <div className="container mx-auto px-6 relative -mt-32 z-10 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 rounded bg-orange-500 text-black text-xs font-black uppercase tracking-wider">
                  {film.categoryLabel}
                </span>
                <span className="text-t-text-sub text-sm">
                  {film.yearLabel} • {film.durationLabel}
                </span>
              </div>

              <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-6 leading-tight">
                {film.title}
              </h1>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={handleLaunchFilm}
                  disabled={!primaryVideoSource}
                  className="px-8 py-4 bg-white text-black font-bold rounded-full hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                >
                  <Play className="w-5 h-5 fill-black" />
                  Lancer le film
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-expanded={showSharePanel}
                  aria-controls="film-share-panel"
                  className={`px-4 py-4 rounded-full border transition-colors ${
                    showSharePanel
                      ? "border-orange-400 bg-white/10"
                      : "border-white/20 hover:bg-white/10"
                  }`}
                >
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-8 rounded-2xl bg-t-surface border border-white/5">
              <h3 className="text-xl font-bold mb-4 text-white">Synopsis</h3>
              <p className="text-t-text-sub leading-relaxed text-lg">{film.synopsisText}</p>
            </div>

            <div className="p-8 rounded-2xl bg-linear-to-br from-purple-900/10 to-blue-900/10 border border-purple-500/20">
              <div className="flex items-center gap-3 mb-6">
                <Cpu className="w-6 h-6 text-purple-400" />
                <h3 className="text-xl font-bold text-purple-100">Fiche IA</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-xs text-purple-400 uppercase tracking-widest mb-1">Stack IA</p>
                  <p className="font-mono text-white font-bold">{film.aiDetails.visuals}</p>
                </div>
                <div>
                  <p className="text-xs text-purple-400 uppercase tracking-widest mb-1">Audio / OST</p>
                  <p className="font-mono text-white font-bold">{film.aiDetails.audio}</p>
                </div>
                <div>
                  <p className="text-xs text-purple-400 uppercase tracking-widest mb-1">Méthodologie</p>
                  <p className="font-mono text-white font-bold">{film.aiDetails.script}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="z-20 p-6 rounded-2xl bg-t-surface border border-white/5 sticky top-24">
              <h3 className="text-sm font-mono text-t-muted uppercase tracking-widest mb-6">
                {t("Réalisé par")}
              </h3>

              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-orange-500 bg-slate-800 flex items-center justify-center text-lg font-black">
                  {directorAvatar ? (
                    <img
                      src={directorAvatar}
                      alt={directorName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    directorInitial
                  )}
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white">{directorName}</h4>
                  <p className="text-xs text-orange-400">{t("Sélection officielle Mars.AI")}</p>
                </div>
              </div>

              <p className="text-sm text-t-text-sub mb-6 leading-relaxed">{directorBio}</p>

              <button
                type="button"
                onClick={() => setShowDirectorDetails((previous) => !previous)}
                className="w-full py-3 rounded-lg border border-white/10 text-sm font-bold flex items-center justify-center gap-2 text-t-text-sub hover:bg-white/5 transition-colors"
              >
                <User className="w-4 h-4" />
                {showDirectorDetails
                  ? t("Masquer le profil réalisateur")
                  : t("Profil réalisateur")}
              </button>

              {showDirectorDetails ? (
                <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4 space-y-2 text-sm text-t-text-sub">
                  {directorProfile.country ? <p><span className="text-t-muted">{t("Pays")}:</span> {directorProfile.country}</p> : null}
                  {directorProfile.school ? <p><span className="text-t-muted">{t("École / Formation")}:</span> {directorProfile.school}</p> : null}
                  {directorProfile.phone ? <p><span className="text-t-muted">{t("Téléphone")}:</span> {directorProfile.phone}</p> : null}
                  {film.director_email ? <p><span className="text-t-muted">{t("Email")}:</span> {film.director_email}</p> : null}
                  {directorBirthDateLabel ? <p><span className="text-t-muted">{t("Date de naissance")}:</span> {directorBirthDateLabel}</p> : null}
                  {directorSocialLinks ? (
                    <p className="whitespace-pre-line">
                      <span className="text-t-muted">{t("Réseaux")}:</span> {directorSocialLinks}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div>
              <h3 className="text-sm font-mono text-t-muted uppercase tracking-widest mb-6">
                {t("Vous aimerez aussi")}
              </h3>
              <div className="space-y-4">
                {suggestions.map((suggestedFilm) => (
                  <Link
                    to={`/film/${suggestedFilm.id}`}
                    key={suggestedFilm.id}
                    className="flex gap-4 group p-3 rounded-xl hover:bg-white/5 transition-colors"
                  >
                    <div className="w-24 h-16 rounded-lg overflow-hidden relative shrink-0">
                      <img
                        src={suggestedFilm.posterUrl}
                        alt={suggestedFilm.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h5 className="font-bold text-white text-sm group-hover:text-orange-500 transition-colors line-clamp-1">
                        {suggestedFilm.title}
                      </h5>
                      <p className="text-xs text-t-muted mt-1">
                        {suggestedFilm.categoryLabel}
                      </p>
                    </div>
                  </Link>
                ))}
                {suggestions.length === 0 ? (
                  <p className="text-sm text-t-muted">{t("Pas d'autres films disponibles.")}</p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
