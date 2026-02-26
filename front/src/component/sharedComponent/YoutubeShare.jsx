import React, { useState } from 'react';

const extractYouTubeId = (input) => {
  const raw = String(input || "").trim();
  if (!raw) return "";

  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;

  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtu.be") {
      return parsed.pathname.split("/").filter(Boolean)[0] || "";
    }
    if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      if (parsed.pathname === "/watch") {
        return parsed.searchParams.get("v") || "";
      }
      const parts = parsed.pathname.split("/").filter(Boolean);
      if (parts.length >= 2 && ["embed", "shorts", "live"].includes(parts[0])) {
        return parts[1] || "";
      }
    }
  } catch {
    // ignore URL parse failure
  }

  const fallback = raw.match(/(?:v=|\/)([A-Za-z0-9_-]{11})(?:[?&#/]|$)/);
  return fallback?.[1] || "";
};

const normalizeUrl = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  if (/^\/\//.test(raw)) return `https:${raw}`;
  return raw;
};

const getOrigin = () => {
  if (typeof window === "undefined") return "http://localhost:5173";
  return window.location.origin || "http://localhost:5173";
};

const getCurrentPageUrl = () => {
  if (typeof window === "undefined") return "";
  return window.location.href || "";
};

const copyText = async (value) => {
  const text = String(value || "");
  if (!text) return false;
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    if (typeof document === "undefined") return false;
    const input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "absolute";
    input.style.left = "-9999px";
    document.body.appendChild(input);
    input.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(input);
    return Boolean(ok);
  } catch {
    return false;
  }
};

const openInNewTab = (url) => {
  if (!url || typeof window === "undefined") return false;
  window.open(url, "_blank", "noopener,noreferrer");
  return true;
};

const SocialMediaService = {
  prepareShareData(film) {
    const safeFilm = film && typeof film === "object" ? film : {};
    const title = String(safeFilm.title || "").trim() || "Film";
    const directorName = String(
      safeFilm.directorName ||
      safeFilm.director_name ||
      `${safeFilm.director_first_name || ""} ${safeFilm.director_last_name || ""}`
    ).trim();

    const youtubeCandidates = [
      safeFilm.youtube_url,
      safeFilm.video_file_url,
      safeFilm.video_link_yt_url,
      safeFilm.video_url,
    ].map(normalizeUrl).filter(Boolean);

    let youtubeUrl = youtubeCandidates.find((url) => /youtu(\.be|be\.com|be-nocookie\.com)/i.test(url)) || "";
    const youtubeId = extractYouTubeId(youtubeUrl || youtubeCandidates[0] || "");
    if (!youtubeUrl && youtubeId) {
      youtubeUrl = `https://www.youtube.com/watch?v=${youtubeId}`;
    }

    const filmId = Number(safeFilm.id);
    const pageUrl = filmId > 0
      ? `${getOrigin()}/film/${filmId}`
      : getCurrentPageUrl();

    const shareUrl = youtubeUrl || pageUrl;
    const shareText = directorName ? `${title} • ${directorName}` : title;

    return {
      isValid: Boolean(shareUrl),
      title,
      directorName,
      pageUrl,
      youtubeUrl,
      shareUrl,
      shareText,
    };
  },

  isWebShareAvailable() {
    return typeof navigator !== "undefined" && typeof navigator.share === "function";
  },

  isMobileDevice() {
    if (typeof navigator === "undefined") return false;
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
  },

  async shareOn(platform, shareData) {
    if (!shareData?.isValid) return false;

    const url = encodeURIComponent(shareData.shareUrl);
    const text = encodeURIComponent(shareData.shareText);

    switch (platform) {
      case "copy":
        return copyText(shareData.shareUrl);
      case "youtube":
        return openInNewTab(shareData.youtubeUrl || shareData.shareUrl);
      case "native":
        if (!this.isWebShareAvailable()) return false;
        try {
          await navigator.share({
            title: shareData.title,
            text: shareData.shareText,
            url: shareData.shareUrl,
          });
          return true;
        } catch {
          return false;
        }
      case "facebook":
        return openInNewTab(`https://www.facebook.com/sharer/sharer.php?u=${url}`);
      case "twitter":
        return openInNewTab(`https://twitter.com/intent/tweet?url=${url}&text=${text}`);
      case "whatsapp":
        return openInNewTab(`https://wa.me/?text=${text}%20${url}`);
      case "linkedin":
        return openInNewTab(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`);
      case "telegram":
        return openInNewTab(`https://t.me/share/url?url=${url}&text=${text}`);
      case "reddit":
        return openInNewTab(`https://www.reddit.com/submit?url=${url}&title=${text}`);
      case "pinterest":
        return openInNewTab(`https://pinterest.com/pin/create/button/?url=${url}&description=${text}`);
      case "email":
        if (typeof window === "undefined") return false;
        window.location.href = `mailto:?subject=${encodeURIComponent(shareData.title)}&body=${text}%20${url}`;
        return true;
      case "qrcode":
        return openInNewTab(`https://api.qrserver.com/v1/create-qr-code/?size=1024x1024&data=${url}`);
      default:
        return false;
    }
  },
};

/**
 * Composant de partage pour vidéos YouTube
 * Interface utilisateur pour partager sur tous les réseaux sociaux
 */
const YouTubeShare = ({ film }) => {
  const [copied, setCopied] = useState(false);
  const [showInstagramModal, setShowInstagramModal] = useState(false);

  // Préparer toutes les données de partage via le service
  const shareData = SocialMediaService.prepareShareData(film);
  const canUseWebShare = SocialMediaService.isWebShareAvailable();
  const safeFilm = film && typeof film === "object" ? film : {};

  // Copier le lien
  const handleCopyLink = async () => {
    const success = await SocialMediaService.shareOn('copy', shareData);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Gestionnaire de partage générique
  const handleShare = async (platform) => {
    if (platform === 'instagram') {
      setShowInstagramModal(true);
      return;
    }
    await SocialMediaService.shareOn(platform, shareData);
  };

  // Si aucune URL valide
  if (!shareData.isValid) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-700 text-sm">
          ⚠️ Aucune URL de partage disponible pour ce film.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="p-6 rounded-2xl bg-[#09090b] border border-white/5 backdrop-blur-xl">
        <h3 className="text-lg font-mono uppercase tracking-widest text-slate-400 mb-2">
          Partager ce film
        </h3>
        
        {safeFilm.title && (
         <p className="text-sm text-slate-500 mb-6">
            <span className="font-semibold">{safeFilm.title}</span>
            {safeFilm.directorName && <span> • {safeFilm.directorName}</span>}
          </p>
        )}

        {/* Lien YouTube Direct */}
        {shareData.youtubeUrl && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <svg className="w-8 h-8 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Vidéo sur YouTube</p>
                  <p className="text-xs text-gray-600">Partagez directement le lien YouTube</p>
                </div>
              </div>
              <button
                onClick={() => handleShare('youtube')}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Ouvrir
              </button>
            </div>
          </div>
        )}

        {/* Bouton de partage natif (mobile) */}
        {canUseWebShare && (
          <button
            onClick={() => handleShare('native')}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg transition-all transform hover:scale-[1.02] shadow-md mb-4"
          >
            <ShareIcon />
            <span className="font-medium">Partager</span>
          </button>
        )}

        {/* Séparateur */}
        {canUseWebShare && (
          <div className="relative mb-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Ou choisir une plateforme</span>
            </div>
          </div>
        )}

        {/* Grille des réseaux sociaux */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <SocialButton
            platform="facebook"
            onClick={() => handleShare('facebook')}
            icon={<FacebookIcon />}
            label="Facebook"
            bgColor="bg-blue-50"
            hoverColor="hover:bg-blue-100"
            iconBg="bg-blue-600"
          />

          <SocialButton
            platform="twitter"
            onClick={() => handleShare('twitter')}
            icon={<TwitterIcon />}
            label="X"
            bgColor="bg-gray-50"
            hoverColor="hover:bg-gray-100"
            iconBg="bg-black"
          />

          <SocialButton
            platform="whatsapp"
            onClick={() => handleShare('whatsapp')}
            icon={<WhatsAppIcon />}
            label="WhatsApp"
            bgColor="bg-green-50"
            hoverColor="hover:bg-green-100"
            iconBg="bg-green-500"
          />

          <SocialButton
            platform="linkedin"
            onClick={() => handleShare('linkedin')}
            icon={<LinkedInIcon />}
            label="LinkedIn"
            bgColor="bg-blue-50"
            hoverColor="hover:bg-blue-100"
            iconBg="bg-blue-700"
          />

          <SocialButton
            platform="telegram"
            onClick={() => handleShare('telegram')}
            icon={<TelegramIcon />}
            label="Telegram"
            bgColor="bg-blue-50"
            hoverColor="hover:bg-blue-100"
            iconBg="bg-blue-500"
          />

          <SocialButton
            platform="instagram"
            onClick={() => handleShare('instagram')}
            icon={<InstagramIcon />}
            label="Instagram"
            bgColor="bg-gradient-to-br from-purple-50 to-pink-50"
            hoverColor="hover:from-purple-100 hover:to-pink-100"
            iconBg="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500"
          />
        </div>

        {/* Actions secondaires */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <button
            onClick={() => handleShare('reddit')}
            className="flex items-center justify-center gap-2 bg-orange-50 hover:bg-orange-100 text-orange-700 px-4 py-2 rounded-lg transition-colors text-sm"
          >
            <RedditIcon />
            Reddit
          </button>

          <button
            onClick={() => handleShare('pinterest')}
            className="flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 px-4 py-2 rounded-lg transition-colors text-sm"
          >
            <PinterestIcon />
            Pinterest
          </button>
        </div>

        {/* Copier le lien */}
        <button
          onClick={handleCopyLink}
          className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-3 rounded-lg transition-colors mb-3"
        >
          <CopyIcon />
          <span className="text-sm font-medium">
            {copied ? '✓ Lien copié !' : 'Copier le lien YouTube'}
          </span>
        </button>

        {/* Email */}
        <button
          onClick={() => handleShare('email')}
          className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-3 rounded-lg transition-colors"
        >
          <EmailIcon />
          <span className="text-sm font-medium">Partager par email</span>
        </button>

        {/* QR Code */}
        <button
          onClick={() => handleShare('qrcode')}
          className="w-full mt-3 flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 hover:border-gray-400 text-gray-600 px-4 py-3 rounded-lg transition-colors"
        >
          <QRCodeIcon />
          <span className="text-sm font-medium">Générer un QR Code</span>
        </button>

        {/* Info */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
          <p className="text-xs text-blue-700 flex items-start gap-2">
            <InfoIcon />
            <span>
              <strong>Astuce:</strong> Le lien YouTube permet un partage optimisé sur tous les réseaux sociaux avec aperçu vidéo automatique.
            </span>
          </p>
        </div>
      </div>

      {/* Modal Instagram */}
      {showInstagramModal && (
        <InstagramModal
          shareData={shareData}
          onClose={() => setShowInstagramModal(false)}
          onCopyLink={handleCopyLink}
          copied={copied}
        />
      )}
    </>
  );
};

// Composant bouton social réutilisable
const SocialButton = ({ platform, onClick, icon, label, bgColor, hoverColor, iconBg }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center gap-2 p-3 ${bgColor} ${hoverColor} rounded-lg transition-colors group`}
    title={`Partager sur ${label}`}
    aria-label={`Partager sur ${label}`}
  >
    <div className={`w-10 h-10 ${iconBg} rounded-full flex items-center justify-center group-hover:scale-110 transition-transform`}>
      {icon}
    </div>
    <span className="text-xs font-medium text-gray-700">{label}</span>
  </button>
);

// Modal Instagram
const InstagramModal = ({ shareData, onClose, onCopyLink, copied }) => {
  const isMobile = SocialMediaService.isMobileDevice();

  const handleCopyAndOpen = () => {
    onCopyLink();
    if (isMobile && shareData.youtubeUrl) {
      window.open(shareData.youtubeUrl, '_blank');
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" 
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6" 
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-lg font-bold text-gray-900">Partager sur Instagram</h4>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Fermer"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="space-y-4">
          {/* Instructions mobile */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-100">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                <InstagramIcon />
              </div>
              <div>
                <h5 className="font-semibold text-gray-900 mb-1">Sur mobile :</h5>
                <ol className="text-sm text-gray-700 space-y-1 list-decimal list-inside">
                  <li>Ouvrez la vidéo YouTube</li>
                  <li>Appuyez sur "Partager"</li>
                  <li>Sélectionnez "Instagram Stories" ou "Instagram"</li>
                  <li>La vidéo s'ouvrira directement dans Instagram</li>
                </ol>
              </div>
            </div>
          </div>

          {/* Instructions desktop */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                <DesktopIcon />
              </div>
              <div>
                <h5 className="font-semibold text-gray-900 mb-1">Sur ordinateur :</h5>
                <ol className="text-sm text-gray-700 space-y-1 list-decimal list-inside">
                  <li>Copiez le lien YouTube ci-dessous</li>
                  <li>Ouvrez Instagram sur votre téléphone</li>
                  <li>Créez une Story ou un Post</li>
                  <li>Collez le lien dans votre description</li>
                </ol>
              </div>
            </div>
          </div>

          <button
            onClick={handleCopyAndOpen}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-3 rounded-lg transition-all font-medium"
          >
            {copied ? '✓ Lien copié !' : 'Copier le lien YouTube'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ============ ICÔNES SVG ============

const ShareIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
  </svg>
);

const FacebookIcon = () => (
  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

const TwitterIcon = () => (
  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const WhatsAppIcon = () => (
  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
  </svg>
);

const LinkedInIcon = () => (
  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

const TelegramIcon = () => (
  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
  </svg>
);

const InstagramIcon = () => (
  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
  </svg>
);

const RedditIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/>
  </svg>
);

const PinterestIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z"/>
  </svg>
);

const CopyIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const EmailIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

const QRCodeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
  </svg>
);

const InfoIcon = () => (
  <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
  </svg>
);

const CloseIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const DesktopIcon = () => (
  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

export default YouTubeShare;
