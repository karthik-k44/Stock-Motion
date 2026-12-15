import { Router } from 'express';
import { RequireAuth } from '@/backend/middleware/auth.middleware';
import { BaseRoleTypeEnum } from '@/backend/types/business';
import { AppTabEnum } from '@/backend/types/template';
import { businessesController } from './businesses.controller';
import { RequireRole, RequireTab } from './businesses.middleware';

export const businessesRoutes = Router();

businessesRoutes.get('/', RequireAuth, businessesController.ListMine);
businessesRoutes.post('/', RequireAuth, businessesController.Create);
businessesRoutes.post('/batch', RequireAuth, businessesController.CreateMany);

/** `/api/businesses/:businessId` — mounted behind RequireAuth + RequireBusinessRole() in app.ts. */
export const businessRoutes = Router();

businessRoutes.get('/', businessesController.Get);
businessRoutes.patch('/', RequireTab(AppTabEnum.SETTINGS), businessesController.Update);
businessRoutes.post('/reset', RequireRole(BaseRoleTypeEnum.OWNER), businessesController.Reset);
// Marks the inventory deleted (kept in the database); owners only, confirmed with { confirm: 'delete' }.
businessRoutes.delete('/', RequireRole(BaseRoleTypeEnum.OWNER), businessesController.Delete);
// Orders are assigned to members and the activity log filters by them.
businessRoutes.get('/members', RequireTab(AppTabEnum.TEAM, AppTabEnum.ORDERS, AppTabEnum.ACTIVITY), businessesController.ListMembers);
businessRoutes.patch('/members/:accountId', RequireRole(BaseRoleTypeEnum.OWNER), businessesController.UpdateMember);
businessRoutes.delete('/members/:accountId', businessesController.RemoveMember);
