import { Partner } from '../models/index.js';

export const getAllPartners = async (req, res) => {
  try {
    const partners = await Partner.findAll({ order: [['created_at', 'DESC']] });
    res.json(partners);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
};

export const getPartnerById = async (req, res) => {
  try {
    const partner = await Partner.findByPk(req.params.id);
    if (!partner) return res.status(404).json({ error: 'NOT_FOUND' });
    res.json(partner);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
};

export const createPartner = async (req, res) => {
  try {
    const { name, logo_url, website_url, prices_id = null } = req.body;
    const partner = await Partner.create({ name, logo_url, website_url, prices_id });
    res.status(201).json(partner);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
};

export const updatePartner = async (req, res) => {
  try {
    const partner = await Partner.findByPk(req.params.id);
    if (!partner) return res.status(404).json({ error: 'NOT_FOUND' });

    const { name, logo_url, website_url, prices_id } = req.body;

    await partner.update({
      ...(name !== undefined ? { name } : {}),
      ...(logo_url !== undefined ? { logo_url } : {}),
      ...(website_url !== undefined ? { website_url } : {}),
      ...(prices_id !== undefined ? { prices_id } : {}),
    });

    res.json(partner);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
};

export const deletePartner = async (req, res) => {
  try {
    const partner = await Partner.findByPk(req.params.id);
    if (!partner) return res.status(404).json({ error: 'NOT_FOUND' });

    await partner.destroy();
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
};
