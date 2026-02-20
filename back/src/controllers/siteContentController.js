import { SiteContent } from '../models/index.js';

export const getSiteContent = async (req, res) => {
  try {
    const config = await SiteContent.findOne({ where: { key: 'main_config' } });
    if (!config) {
      return res.status(404).json({ message: 'Configuration not found' });
    }
    res.json(config.content);
  } catch (error) {
    console.error('Error fetching site content:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateSiteContent = async (req, res) => {
  try {
    const newData = req.body;
    let config = await SiteContent.findOne({ where: { key: 'main_config' } });

    if (config) {
      // Merge profond ou remplacement ?
      // Pour simplifier, on remplace tout le contenu par le nouveau body (qui contient tout l'objet siteData)
      // Mais attention, si le frontend n'envoie qu'une partie, on perd le reste ?
      // Le frontend envoie tout le state 'siteData' dans l'exemple admin.
      // Mais si on veut être prudent, on merge.
      // Cependant, JSON en SQL remplace tout l'objet.
      // Si on veut faire un patch partiel, il faudrait le gérer.
      // Ici, on supposera que le client envoie l'objet complet mis à jour.
      
      config.content = newData;
      await config.save();
    } else {
      config = await SiteContent.create({
        key: 'main_config',
        content: newData
      });
    }

    res.json({ message: 'Configuration updated successfully', content: config.content });
  } catch (error) {
    console.error('Error updating site content:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
