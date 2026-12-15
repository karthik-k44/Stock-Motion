import { Router } from 'express';
import { RequireRole, RequireTab } from '@/backend/modules/businesses/rest-api/businesses.middleware';
import { MANAGEMENT_ROLES } from '@/backend/types/business';
import { AppTabEnum } from '@/backend/types/template';
import { deliveriesController } from './deliveries.controller';

export const deliveriesRoutes = Router();

deliveriesRoutes.use(RequireTab(AppTabEnum.DELIVERIES));

const managers = RequireRole(...MANAGEMENT_ROLES);

deliveriesRoutes.get('/', deliveriesController.List);
deliveriesRoutes.post('/', managers, deliveriesController.Create);
deliveriesRoutes.post('/reorder', managers, deliveriesController.Reorder);
deliveriesRoutes.get('/:number', deliveriesController.Get);
deliveriesRoutes.post('/:number/status', deliveriesController.UpdateStatus);
deliveriesRoutes.post('/:number/receive', deliveriesController.Receive);
