import { Router } from 'express';
import { RequireTab } from '@/backend/modules/businesses/rest-api/businesses.middleware';
import { AppTabEnum } from '@/backend/types/template';
import { activityController } from './activity.controller';

export const activityRoutes = Router();

activityRoutes.get('/', RequireTab(AppTabEnum.ACTIVITY), activityController.List);
