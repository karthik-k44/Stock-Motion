import type { Request, Response } from 'express';
import { PageOf, SendList } from '@/backend/common/utils/pagination';
import { ScopeOf } from '@/backend/modules/businesses/rest-api/businesses.middleware';
import { itemsService } from '../items.service';
import {
  AdjustStockSchema,
  CreateItemSchema,
  ListItemsQuerySchema,
  RelocateSchema,
  SetComponentsSchema,
  SkuParamSchema,
  UpdateItemSchema,
} from '../items.validators';

const skuOf = (req: Request) => SkuParamSchema.parse(req.params).sku;

export const itemsController = {
  List: async (req: Request, res: Response) => {
    const scope = ScopeOf(req);
    const filters = ListItemsQuerySchema.parse(req.query);
    const page = PageOf(req.query);
    SendList(res, await itemsService.List(scope, filters, page), page && (await itemsService.Count(scope, filters)));
  },
  Get: async (req: Request, res: Response) => {
    res.json(await itemsService.Get(ScopeOf(req), skuOf(req)));
  },
  Create: async (req: Request, res: Response) => {
    res.status(201).json(await itemsService.Create(ScopeOf(req), CreateItemSchema.parse(req.body)));
  },
  Update: async (req: Request, res: Response) => {
    res.json(await itemsService.Update(ScopeOf(req), skuOf(req), UpdateItemSchema.parse(req.body)));
  },
  Archive: async (req: Request, res: Response) => {
    await itemsService.Archive(ScopeOf(req), skuOf(req));
    res.status(204).send();
  },
  SetComponents: async (req: Request, res: Response) => {
    res.json(await itemsService.SetComponents(ScopeOf(req), skuOf(req), SetComponentsSchema.parse(req.body)));
  },
  Adjust: async (req: Request, res: Response) => {
    res.json(await itemsService.Adjust(ScopeOf(req), skuOf(req), AdjustStockSchema.parse(req.body)));
  },
  Relocate: async (req: Request, res: Response) => {
    res.json(await itemsService.Relocate(ScopeOf(req), skuOf(req), RelocateSchema.parse(req.body)));
  },
};
