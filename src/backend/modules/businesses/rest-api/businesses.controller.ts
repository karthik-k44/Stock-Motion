import type { Request, Response } from 'express';
import { PageOf, SendList } from '@/backend/common/utils/pagination';
import { AccountOf } from '@/backend/middleware/auth.middleware';
import { businessesService } from '../businesses.service';
import {
  AccountIdParamSchema,
  ConfirmDeleteSchema,
  CreateBusinessesSchema,
  CreateBusinessSchema,
  UpdateBusinessSchema,
  UpdateMemberSchema,
} from '../businesses.validators';
import { ScopeOf } from './businesses.middleware';

export const businessesController = {
  ListMine: async (req: Request, res: Response) => {
    const accountId = AccountOf(req).id;
    const page = PageOf(req.query);
    SendList(res, await businessesService.ListMine(accountId, page), page && (await businessesService.CountMine(accountId)));
  },
  Create: async (req: Request, res: Response) => {
    res.status(201).json(await businessesService.Create(AccountOf(req), CreateBusinessSchema.parse(req.body)));
  },
  CreateMany: async (req: Request, res: Response) => {
    res.status(201).json(await businessesService.CreateMany(AccountOf(req), CreateBusinessesSchema.parse(req.body)));
  },
  Get: async (req: Request, res: Response) => {
    res.json(await businessesService.Get(ScopeOf(req)));
  },
  Update: async (req: Request, res: Response) => {
    res.json(await businessesService.Update(ScopeOf(req), UpdateBusinessSchema.parse(req.body)));
  },
  Reset: async (req: Request, res: Response) => {
    ConfirmDeleteSchema.parse(req.body);
    res.json(await businessesService.Reset(ScopeOf(req)));
  },
  Delete: async (req: Request, res: Response) => {
    ConfirmDeleteSchema.parse(req.body);
    res.json(await businessesService.Delete(ScopeOf(req)));
  },
  ListMembers: async (req: Request, res: Response) => {
    const scope = ScopeOf(req);
    const page = PageOf(req.query);
    SendList(res, await businessesService.ListMembers(scope, page), page && (await businessesService.CountMembers(scope)));
  },
  UpdateMember: async (req: Request, res: Response) => {
    const { accountId } = AccountIdParamSchema.parse(req.params);
    res.json(await businessesService.UpdateMember(ScopeOf(req), accountId, UpdateMemberSchema.parse(req.body)));
  },
  RemoveMember: async (req: Request, res: Response) => {
    const { accountId } = AccountIdParamSchema.parse(req.params);
    res.json(await businessesService.RemoveMember(ScopeOf(req), accountId));
  },
};
