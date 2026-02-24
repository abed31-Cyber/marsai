/**
 * Service de partage sur les réseaux sociaux
 * Gère toute la logique métier pour le partage de vidéos YouTube
 */

export class SocialMediaService {
  /**
   * Extrait l'ID YouTube depuis une URL
   * @param {string} url - URL YouTube à analyser
   * @returns {string|null} - ID de la vidéo ou null
   */
  static extractYouTubeId(url) {
    if (!url) return null;
    
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
      /youtube\.com\/embed\/([^&\n?#]+)/,
      /youtube\.com\/v\/([^&\n?#]+)/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }
    return null;
  }

  /**
   * Génère l'URL YouTube complète
   * @param {string} videoUrl - URL de la vidéo
   * @returns {string|null}
   */
  static generateYouTubeUrl(videoUrl) {
    const youtubeId = this.extractYouTubeId(videoUrl);
    return youtubeId ? `https://www.youtube.com/watch?v=${youtubeId}` : null;
  }

  /**
   * Génère l'URL de la page du film
   * @param {string} filmId - ID du film
   * @returns {string}
   */
  static generateFilmPageUrl(filmId) {
    return `${window.location.origin}/film/${filmId}`;
  }

  /**
   * Prépare le texte de partage
   * @param {Object} film - Données du film
   * @returns {Object} - Texte formaté et titre
   */
  static prepareShareContent(film) {
    const title = film.title || 'Découvrez ce court-métrage';
    const director = film.directorName ? `\nRéalisé par ${film.directorName}` : '';
    const category = film.categoryLabel ? `\n${film.categoryLabel}` : '';
    
    return {
      title,
      text: `🎬 ${title}${director}${category}`,
      shortText: `${title}${director}`,
    };
  }

  /**
   * Copie du texte dans le presse-papiers
   * @param {string} text - Texte à copier
   * @returns {Promise<boolean>}
   */
  static async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      console.error('Erreur lors de la copie:', err);
      return false;
    }
  }

  /**
   * Vérifie si l'API Web Share est disponible
   * @returns {boolean}
   */
  static isWebShareAvailable() {
    return typeof navigator !== 'undefined' && !!navigator.share;
  }

  /**
   * Partage natif (API Web Share)
   * @param {Object} params - Paramètres de partage
   * @returns {Promise<boolean>}
   */
  static async nativeShare({ title, text, url }) {
    if (!this.isWebShareAvailable()) {
      return false;
    }

    try {
      await navigator.share({ title, text, url });
      return true;
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('Erreur de partage natif:', err);
      }
      return false;
    }
  }

  /**
   * Génère l'URL de partage Facebook
   * @param {string} url - URL à partager
   * @returns {string}
   */
  static getFacebookShareUrl(url) {
    return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  }

  /**
   * Génère l'URL de partage Twitter/X
   * @param {string} text - Texte du tweet
   * @param {string} url - URL à partager
   * @param {Array<string>} hashtags - Hashtags optionnels
   * @returns {string}
   */
  static getTwitterShareUrl(text, url, hashtags = ['ShortFilm', 'Cinema']) {
    const tweetText = `${text}\n\n${hashtags.map(tag => `#${tag}`).join(' ')}`;
    return `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(url)}`;
  }

  /**
   * Génère l'URL de partage WhatsApp
   * @param {string} text - Texte du message
   * @param {string} url - URL à partager
   * @returns {string}
   */
  static getWhatsAppShareUrl(text, url) {
    const message = `${text}\n\n🎥 Regardez ici: ${url}`;
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  }

  /**
   * Génère l'URL de partage LinkedIn
   * @param {string} url - URL à partager
   * @returns {string}
   */
  static getLinkedInShareUrl(url) {
    return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  }

  /**
   * Génère l'URL de partage Telegram
   * @param {string} text - Texte du message
   * @param {string} url - URL à partager
   * @returns {string}
   */
  static getTelegramShareUrl(text, url) {
    return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
  }

  /**
   * Génère l'URL de partage Reddit
   * @param {string} title - Titre du post
   * @param {string} url - URL à partager
   * @returns {string}
   */
  static getRedditShareUrl(title, url) {
    return `https://reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`;
  }

  /**
   * Génère l'URL de partage Pinterest
   * @param {string} url - URL à partager
   * @param {string} mediaUrl - URL de l'image
   * @param {string} description - Description du pin
   * @returns {string}
   */
  static getPinterestShareUrl(url, mediaUrl, description) {
    const fullMediaUrl = mediaUrl && mediaUrl.startsWith('http') 
      ? mediaUrl 
      : `${window.location.origin}${mediaUrl}`;
    return `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&media=${encodeURIComponent(fullMediaUrl)}&description=${encodeURIComponent(description)}`;
  }

  /**
   * Génère le lien mailto pour partage par email
   * @param {string} subject - Sujet de l'email
   * @param {string} body - Corps de l'email
   * @returns {string}
   */
  static getEmailShareUrl(subject, body) {
    return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  /**
   * Génère l'URL d'un QR Code
   * @param {string} url - URL à encoder dans le QR code
   * @param {number} size - Taille du QR code (défaut: 300)
   * @returns {string}
   */
  static getQRCodeUrl(url, size = 300) {
    return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(url)}`;
  }

  /**
   * Ouvre une fenêtre popup pour le partage
   * @param {string} url - URL à ouvrir
   * @param {number} width - Largeur de la fenêtre
   * @param {number} height - Hauteur de la fenêtre
   */
  static openSharePopup(url, width = 600, height = 400) {
    const left = (window.screen.width - width) / 2;
    const top = (window.screen.height - height) / 2;
    const features = `width=${width},height=${height},left=${left},top=${top}`;
    window.open(url, '_blank', features);
  }

  /**
   * Détecte si l'utilisateur est sur mobile
   * @returns {boolean}
   */
  static isMobileDevice() {
    return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  }

  /**
   * Prépare toutes les données nécessaires au partage
   * @param {Object} film - Données du film
   * @returns {Object} - Configuration complète de partage
   */
  static prepareShareData(film) {
    const youtubeUrl = this.generateYouTubeUrl(film?.video_file_url || film?.video_file_url);
    const filmPageUrl = this.generateFilmPageUrl(film.id);
    const shareContent = this.prepareShareContent(film);
    
    return {
      youtubeUrl,
      filmPageUrl,
      shareUrl: youtubeUrl || filmPageUrl,
      title: shareContent.title,
      text: shareContent.text,
      shortText: shareContent.shortText,
      posterUrl: film.posterUrl,
      isValid: !!(youtubeUrl || filmPageUrl),
    };
  }

  /**
   * Exécute le partage sur une plateforme spécifique
   * @param {string} platform - Nom de la plateforme
   * @param {Object} shareData - Données de partage préparées
   * @returns {Promise<void>}
   */
  static async shareOn(platform, shareData) {
    const { youtubeUrl, filmPageUrl, shareUrl, title, text, posterUrl } = shareData;

    switch (platform) {
      case 'native':
        return this.nativeShare({ title, text, url: shareUrl });

      case 'facebook':
        this.openSharePopup(this.getFacebookShareUrl(shareUrl));
        break;

      case 'twitter':
        this.openSharePopup(this.getTwitterShareUrl(text, shareUrl));
        break;

      case 'whatsapp':
        window.open(this.getWhatsAppShareUrl(text, shareUrl), '_blank');
        break;

      case 'linkedin':
        this.openSharePopup(this.getLinkedInShareUrl(shareUrl));
        break;

      case 'telegram':
        window.open(this.getTelegramShareUrl(text, shareUrl), '_blank');
        break;

      case 'reddit':
        this.openSharePopup(this.getRedditShareUrl(title, shareUrl), 800, 600);
        break;

      case 'pinterest':
        this.openSharePopup(this.getPinterestShareUrl(shareUrl, posterUrl, text), 750, 550);
        break;

      case 'email':
        const emailBody = `${text}\n\n🎥 Regardez la vidéo sur YouTube:\n${shareUrl}\n\nBon visionnage !`;
        window.location.href = this.getEmailShareUrl(title, emailBody);
        break;

      case 'youtube':
        if (youtubeUrl) {
          window.open(youtubeUrl, '_blank');
        }
        break;

      case 'qrcode':
        window.open(this.getQRCodeUrl(shareUrl), '_blank');
        break;

      case 'copy':
        return this.copyToClipboard(shareUrl);

      default:
        console.warn(`Plateforme de partage inconnue: ${platform}`);
    }
  }
}

export default SocialMediaService;