import { Router } from 'express';
import { RequireTab } from '@/backend/modules/businesses/rest-api/businesses.middleware';
import { AppTabEnum } from '@/backend/types/template';
import { categoriesController } from './categories.controller';

export const categoriesRoutes = Router();

categoriesRoutes.get('/', categoriesController.List);
categoriesRoutes.post('/', RequireTab(AppTabEnum.SETTINGS), categoriesController.Create);
categoriesRoutes.delete('/:code', RequireTab(AppTabEnum.SETTINGS), categoriesController.Delete);
