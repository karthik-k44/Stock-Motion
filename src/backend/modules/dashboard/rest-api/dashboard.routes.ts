import { Router } from 'express';
import { RequireTab } from '@/backend/modules/businesses/rest-api/businesses.middleware';
import { AppTabEnum } from '@/backend/types/template';
import { dashboardController } from './dashboard.controller';

export const dashboardRoutes = Router();

dashboardRoutes.get('/', RequireTab(AppTabEnum.DASHBOARD), dashboardController.Get);
dashboardRoutes.get('/summary', dashboardController.GetSummary);
