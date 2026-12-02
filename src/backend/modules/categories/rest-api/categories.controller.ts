import type { Request, Response } from 'express';
import { PageOf, SendList } from '@/backend/common/utils/pagination';
import { ScopeOf } from '@/backend/modules/businesses/rest-api/businesses.middleware';
import { categoriesService } from '../categories.service';
import { CategoryCodeParamSchema, CreateCategorySchema } from '../categories.validators';

export const categoriesController = {
  List: async (req: Request, res: Response) => {
    const scope = ScopeOf(req);
    const page = PageOf(req.query);
    SendList(res, await categoriesService.List(scope, page), page && (await categoriesService.Count(scope)));
  },
  Create: async (req: Request, res: Response) => {
    res.status(201).json(await categoriesService.Create(ScopeOf(req), CreateCategorySchema.parse(req.body)));
  },
  Delete: async (req: Request, res: Response) => {
    res.json(await categoriesService.Delete(ScopeOf(req), CategoryCodeParamSchema.parse(req.params).code));
  },
};
