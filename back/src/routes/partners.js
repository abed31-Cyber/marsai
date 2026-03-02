import express from 'express';
import {
  getAllPartners,
  getPartnerById,
  createPartner,
  updatePartner,
  deletePartner,
} from '../controllers/partnerController.js';
import validateRequest from '../middleware/validate.js';
import { z, idParam, safeText, safeUrl, idParamOptional } from '../validation/common.js';

const router = express.Router();

const partnerIdParams = z.object({ id: idParam }).strict();
const partnerCreateSchema = z
  .object({
    name: safeText(120),
    logo_url: safeUrl,
    website_url: safeUrl,
    prices_id: idParamOptional,
  })
  .strict();
const partnerUpdateSchema = z
  .object({
    name: safeText(120).optional(),
    logo_url: safeUrl.optional(),
    website_url: safeUrl.optional(),
    prices_id: idParamOptional,
  })
  .strict();

router.get('/', getAllPartners);
router.get('/:id', validateRequest({ params: partnerIdParams }), getPartnerById);
router.post('/', validateRequest({ body: partnerCreateSchema }), createPartner);
router.put('/:id', validateRequest({ params: partnerIdParams, body: partnerUpdateSchema }), updatePartner);
router.delete('/:id', validateRequest({ params: partnerIdParams }), deletePartner);

export default router;
