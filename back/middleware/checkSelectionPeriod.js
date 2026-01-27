import { SelectionPeriod } from '../models';

/**
 * Middleware pour vérifier si la période de sélection est active.
 * @param {object} req - L'objet de requête Express.
 * @param {object} res - L'objet de réponse Express.
 * @param {function} next - La fonction middleware suivante.
 * @return {void}   elle ne retourne rien, mais appelle next() ou envoie une réponse d'erreur.
 */
export const isSelectionPeriodActive = async (req, res, next) => {
  try {
    // Je récupére la période de sélection la plus récente depuis la base de données.
    const latestPeriod = await SelectionPeriod.findOne({
      order: [['endDate', 'DESC']]
    });
    // je vérifier si la date actuelle est avant la date de fin de la période de sélection.
    const now = new Date();
    // si la période existe et est active, j'appelle next(), sinon je renvoie une erreur.
    if (latestPeriod && now < latestPeriod.endDate) {
      // La période est active
      next();
    } else {
      // Pas de période ou période terminée
      res.status(403).json({ message: "La période de soumission des films est terminée." });
    }

  } catch (error) {
    console.log("Erreur lors de la vérification de la période de sélection :", error);
    res.status(500).json({ message: "Erreur lors de la vérification de la période de sélection.", error });
  }
};