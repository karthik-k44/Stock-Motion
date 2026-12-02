import type { Request, Response } from 'express';
import { PageOf, SendList } from '@/backend/common/utils/pagination';
import { ScopeOf } from '@/backend/modules/businesses/rest-api/businesses.middleware';
import { activityService } from '../activity.service';
import { ListActivityQuerySchema } from '../activity.validators';

export const activityController = {
  List: async (req: Request, res: Response) => {
    const scope = ScopeOf(req);
    const filters = ListActivityQuerySchema.parse(req.query);
    const page = PageOf(req.query);
    SendList(res, await activityService.List(scope, filters, page), page && (await activityService.Count(scope, filters)));
  },
};
