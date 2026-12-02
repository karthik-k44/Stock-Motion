import type { Request, Response } from 'express';
import { PageOf, SendList } from '@/backend/common/utils/pagination';
import { ScopeOf } from '@/backend/modules/businesses/rest-api/businesses.middleware';
import { locationsService } from '../locations.service';
import { CreateLocationSchema } from '../locations.validators';

export const locationsController = {
  List: async (req: Request, res: Response) => {
    const scope = ScopeOf(req);
    const page = PageOf(req.query);
    SendList(res, await locationsService.List(scope, page), page && (await locationsService.Count(scope)));
  },
  Create: async (req: Request, res: Response) => {
    res.status(201).json(await locationsService.Create(ScopeOf(req), CreateLocationSchema.parse(req.body)));
  },
};
