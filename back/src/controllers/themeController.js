/**
 * Contrôleur pour la gestion du thème du site.
 * Stocke le thème dans SiteContent avec la clé 'theme_config'.
 */
import { SiteContent } from '../models/index.js';
import { themeUpdateSchema, defaultTheme } from '../dto/theme.dto.js';

const THEME_KEY = 'theme_config';

/**
 * GET /api/site-content/theme
 * Récupère le thème actuel (accessible publiquement pour l'appliquer côté client).
 */
export const getTheme = async (req, res) => {
  try {
    const config = await SiteContent.findOne({ where: { key: THEME_KEY } });
    if (!config) {
      return res.json(defaultTheme);
    }
    // Merge avec les valeurs par défaut pour garantir toutes les clés
    const theme = { ...defaultTheme, ...config.content };
    return res.json(theme);
  } catch (error) {
    console.error('Error fetching theme:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * PUT /api/site-content/theme
 * Met à jour le thème. Réservé aux admins (protégé par middleware).
 * Accepte des mises à jour partielles (seuls les champs envoyés sont modifiés).
 */
export const updateTheme = async (req, res) => {
  try {
    // Validation Zod
    const result = themeUpdateSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        message: 'Validation error',
        errors: result.error.flatten().fieldErrors,
      });
    }

    const validatedData = result.data;

    let config = await SiteContent.findOne({ where: { key: THEME_KEY } });

    if (config) {
      // Merge partiel : on garde les anciennes valeurs et on écrase celles envoyées
      const updated = { ...defaultTheme, ...config.content, ...validatedData };
      config.content = updated;
      config.changed('content', true); // Force Sequelize à détecter le changement JSON
      await config.save();
      return res.json({ message: 'Theme updated successfully', theme: config.content });
    } else {
      // Première sauvegarde : merge avec les défauts
      const newTheme = { ...defaultTheme, ...validatedData };
      config = await SiteContent.create({
        key: THEME_KEY,
        content: newTheme,
      });
      return res.json({ message: 'Theme created successfully', theme: config.content });
    }
  } catch (error) {
    console.error('Error updating theme:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * POST /api/site-content/theme/reset
 * Réinitialise le thème aux valeurs par défaut. Réservé aux admins.
 */
export const resetTheme = async (req, res) => {
  try {
    let config = await SiteContent.findOne({ where: { key: THEME_KEY } });

    if (config) {
      config.content = { ...defaultTheme };
      config.changed('content', true);
      await config.save();
    } else {
      config = await SiteContent.create({
        key: THEME_KEY,
        content: { ...defaultTheme },
      });
    }

    return res.json({ message: 'Theme reset to defaults', theme: defaultTheme });
  } catch (error) {
    console.error('Error resetting theme:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};
