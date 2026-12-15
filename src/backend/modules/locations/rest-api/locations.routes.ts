import { Router } from 'express';
import { RequireTab } from '@/backend/modules/businesses/rest-api/businesses.middleware';
import { AppTabEnum } from '@/backend/types/template';
import { locationsController } from './locations.controller';

export const locationsRoutes = Router();

locationsRoutes.get('/', RequireTab(AppTabEnum.LOCATIONS, AppTabEnum.INVENTORY), locationsController.List);
locationsRoutes.post('/', RequireTab(AppTabEnum.SETTINGS), locationsController.Create);
