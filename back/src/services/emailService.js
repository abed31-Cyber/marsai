import { Resend } from 'resend';

// Validation des variables d'environnement au démarrage
if (!process.env.RESEND_API_KEY) {
  console.warn('⚠️  RESEND_API_KEY manquante dans .env — les emails ne fonctionneront pas.');
} else if (!process.env.RESEND_API_KEY.startsWith('re_')) {
  console.warn('⚠️  RESEND_API_KEY semble invalide (devrait commencer par "re_"). Vérifiez votre clé sur https://resend.com/api-keys');
}

if (!process.env.RESEND_SEGMENT_ID) {
  console.warn('⚠️  RESEND_SEGMENT_ID manquante dans .env — les contacts et broadcasts ne fonctionneront pas.');
}

const resend = new Resend(process.env.RESEND_API_KEY);
const SEGMENT_ID = process.env.RESEND_SEGMENT_ID;

// fonction pour envoyer un email avec Resend (Transactionnel)
// to: destinataire de l'email
// subject: sujet de l'email
// html: contenu HTML de l'email
export const sendEmail = async ({ to, subject, html }) => {
  try {
    const data = await resend.emails.send({
      from: 'Mars.AI <newsletter@resend.dev>', // Use your verified domain in production
      to,
      subject,
      html,
    });
    return { success: true, data };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error };
  }
};

/**
 * Ajoute un contact global à Resend et l'associe au segment
 * @param {Object} contact - { email, firstName, lastName, segmentId }
 */
export const addContact = async ({ email, firstName, lastName, segmentId }) => {
  try {
    const sid = segmentId || SEGMENT_ID;
    const data = await resend.contacts.create({
      email,
      firstName,
      lastName,
      unsubscribed: false,
      ...(sid ? { segments: [{ id: sid }] } : {}),
    });
    return { success: true, data };
  } catch (error) {
    console.error('Error adding contact:', error);
    return { success: false, error };
  }
};

/**
 * Crée et envoie un broadcast (newsletter) à un segment
 * @param {Object} broadcast - { subject, html, name, segmentId }
 */
export const sendBroadcast = async ({ subject, html, name, segmentId }) => {
  try {
    // 1. Création du broadcast
    const createResponse = await resend.broadcasts.create({
      segmentId: segmentId || SEGMENT_ID,
      from: 'Mars.AI <newsletter@resend.dev>', // Doit correspondre à un domaine vérifié
      subject,
      html,
      name: name || subject, // Nom interne pour le dashboard Resend
    });

    if (createResponse.error) {
      throw createResponse.error;
    }

    const broadcastId = createResponse.data.id;

    // 2. Envoi du broadcast
    const sendResponse = await resend.broadcasts.send(broadcastId);

    return { success: true, data: sendResponse.data };
  } catch (error) {
    console.error('Error handling broadcast:', error);
    return { success: false, error };
  }
};

