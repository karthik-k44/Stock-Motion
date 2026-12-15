import { Router } from 'express';
import { RequireRole, RequireTab } from '@/backend/modules/businesses/rest-api/businesses.middleware';
import { MANAGEMENT_ROLES } from '@/backend/types/business';
import { AppTabEnum } from '@/backend/types/template';
import { customersController } from './customers.controller';

export const customersRoutes = Router();

const customersTab = RequireTab(AppTabEnum.CUSTOMERS);

// New orders choose from this list.
customersRoutes.get('/', RequireTab(AppTabEnum.CUSTOMERS, AppTabEnum.ORDERS), customersController.List);
customersRoutes.get('/:id', customersTab, customersController.Get);
customersRoutes.post('/', customersTab, customersController.Create);
customersRoutes.put('/:id', customersTab, customersController.Update);
customersRoutes.delete('/:id', RequireRole(...MANAGEMENT_ROLES), customersController.Delete);
