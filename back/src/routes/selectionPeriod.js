import { Router } from 'express';
import * as SelectionPeriodController from '../controllers/SelectionPeriodController.js';

const router = Router();

/**
 * Routes admin pour la gestion de la période de sélection
 * TODO: Ajouter le middleware isAdmin pour protéger ces routes
 */

// GET /admin/selection-period - Récupérer la période active
router.get('/', SelectionPeriodController.getCurrent);

// POST /admin/selection-period - Créer une nouvelle période
router.post('/', SelectionPeriodController.create);

// PATCH /admin/selection-period/:id - Modifier une période
router.patch('/:id', SelectionPeriodController.update);

// PATCH /admin/selection-period/:id/lock - Verrouiller la période
router.patch('/:id/lock', SelectionPeriodController.lock);

// PATCH /admin/selection-period/:id/unlock - Déverrouiller la période
router.patch('/:id/unlock', SelectionPeriodController.unlock);

export default router;
