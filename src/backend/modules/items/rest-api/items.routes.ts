import { Router } from 'express';
import { RequireRole, RequireTab } from '@/backend/modules/businesses/rest-api/businesses.middleware';
import { MANAGEMENT_ROLES } from '@/backend/types/business';
import { AppTabEnum } from '@/backend/types/template';
import { itemsController } from './items.controller';

export const itemsRoutes = Router();

const managers = RequireRole(...MANAGEMENT_ROLES);

// Every role reads items: orders, deliveries and storage all show them.
itemsRoutes.get('/', itemsController.List);
itemsRoutes.post('/', managers, itemsController.Create);
itemsRoutes.get('/:sku', itemsController.Get);
itemsRoutes.put('/:sku', managers, itemsController.Update);
itemsRoutes.delete('/:sku', managers, itemsController.Archive);
itemsRoutes.put('/:sku/components', managers, itemsController.SetComponents);
itemsRoutes.post('/:sku/adjustments', RequireTab(AppTabEnum.INVENTORY), itemsController.Adjust);
itemsRoutes.post('/:sku/relocate', RequireTab(AppTabEnum.INVENTORY), itemsController.Relocate);
