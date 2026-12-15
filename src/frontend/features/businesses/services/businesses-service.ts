import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useContext, useSyncExternalStore } from 'react';
import type { ApiError } from '@/frontend/services/api-error';
import { PatchWhere, useOptimisticMutation } from '@/frontend/services/optimistic';
import { CONFIRM_DELETE_WORD } from '@/frontend/components/modal';
import { toast } from '@/frontend/components/ui/sonner';
import { Biz, Delete, Get, Patch, Post } from '@/frontend/services/request';
import { sessionState } from '@/frontend/services/session-state';
import { tokenStore } from '@/frontend/services/token-store';
import { BusinessContext } from '../lib/business-context';
import type {
  BusinessDetailResponseType,
  BusinessResponseType,
  CreateBusinessesInput,
  CreateBusinessInput,
  TemplateResponseType,
  UpdateBusinessInput,
} from '../types';

const businessesKeys = {
  all: ['businesses'] as const,
  mine: () => [...businessesKeys.all, 'mine'] as const,
  templates: () => ['templates'] as const,
  /** Starts with the realtime resource name `business`. */
  detail: (id: string | null) => ['business', id] as const,
};

/** Queries that don't belong to one business and survive a switch. */
const GLOBAL_KEYS = new Set(['session', 'businesses', 'templates', 'invite']);

/** Every business this account belongs to. Kept as a function because AcceptInvite fetches it outside a hook too. */
const ListMine = (): Promise<BusinessResponseType[]> => Get('/businesses');

/** Work in another business: forget everything cached for the previous one. */
const SelectBusiness = (qc: QueryClient, id: string | null) => {
  tokenStore.Advance();
  sessionState.SetBusinessId(id);
  qc.removeQueries({ predicate: (q) => !GLOBAL_KEYS.has(String(q.queryKey[0])) });
};

const useBusinessId = () => useSyncExternalStore(sessionState.Subscribe, sessionState.GetBusinessId);

const useGetMyBusinesses = (enabled = true) => useQuery({ queryKey: businessesKeys.mine(), queryFn: ListMine, enabled });

const useGetTemplates = () =>
  useQuery({
    queryKey: businessesKeys.templates(),
    queryFn: (): Promise<TemplateResponseType[]> => Get('/templates'),
    staleTime: Infinity,
  });

const useGetCurrentBusiness = () => {
  const id = useBusinessId();
  return useQuery({
    queryKey: businessesKeys.detail(id),
    queryFn: (): Promise<BusinessDetailResponseType> => Biz.Get(''),
    enabled: Boolean(id),
    retry: false,
  });
};

/** The current business. Only call under the app shell (BusinessGate provides it once loaded). */
const useBusiness = (): BusinessDetailResponseType => {
  const business = useContext(BusinessContext);
  if (!business) throw new Error('useBusiness() used outside BusinessGate');
  return business;
};

const useCreateBusiness = () => {
  const qc = useQueryClient();
  return useMutation<BusinessDetailResponseType, ApiError, CreateBusinessInput>({
    mutationFn: (input) => Post('/businesses', input),
    onSuccess: async (business) => {
      SelectBusiness(qc, business.id);
      qc.setQueryData(businessesKeys.detail(business.id), business);
      await qc.invalidateQueries({ queryKey: businessesKeys.mine() });
      toast.success(`${business.name} is ready`, { description: business.template.tagline });
    },
  });
};

/** Create every inventory the plan covers in one go, then open the first new one. */
const useCreateBusinesses = () => {
  const qc = useQueryClient();
  return useMutation<BusinessResponseType[], ApiError, CreateBusinessesInput>({
    mutationFn: (input) => Post('/businesses/batch', input),
    onSuccess: async (all, input) => {
      const before = new Set((qc.getQueryData<BusinessResponseType[]>(businessesKeys.mine()) ?? []).map((b) => b.id));
      const opened = all.find((b) => !before.has(b.id)) ?? all[0];
      qc.setQueryData(businessesKeys.mine(), all);
      if (opened) SelectBusiness(qc, opened.id);
      const n = input.inventories.length;
      toast.success(n === 1 ? 'Your inventory is ready' : `Your ${n} inventories are ready`, { description: 'Switch between them from the menu at the top left' });
    },
  });
};

const useUpdateBusiness = () => {
  const id = useBusinessId();
  return useOptimisticMutation({
    mutationFn: (input: UpdateBusinessInput): Promise<BusinessDetailResponseType> => Biz.Patch('', input),
    optimistic: (input) => [
      { queryKey: businessesKeys.detail(id), update: PatchWhere<BusinessDetailResponseType>(() => true, (b) => ({ ...b, ...input })) },
      { queryKey: businessesKeys.mine(), update: PatchWhere<BusinessResponseType>((b) => b.id === id, (b) => ({ ...b, ...input })) },
    ],
    invalidate: [businessesKeys.detail(id), businessesKeys.mine()],
    errorTitle: 'Settings not saved',
    successToast: () => ({ title: 'Settings saved' }),
  });
};

const useRenameBusiness = () => {
  const qc = useQueryClient();
  return useMutation<BusinessDetailResponseType, ApiError, { id: string; name: string }>({
    mutationFn: ({ id, name }) => Patch(`/businesses/${id}`, { name }),
    onSuccess: async (business) => {
      await Promise.all([qc.invalidateQueries({ queryKey: businessesKeys.mine() }), qc.invalidateQueries({ queryKey: businessesKeys.detail(business.id) })]);
      toast.success('Renamed', { description: `It's now called ${business.name}` });
    },
    onError: (err) => toast.error('Not renamed', { description: err.message }),
  });
};

const useResetData = () => {
  const qc = useQueryClient();
  return useMutation<{ ok: true }, ApiError, void>({
    mutationFn: () => Biz.Post('/reset', { confirm: CONFIRM_DELETE_WORD }),
    onSuccess: async () => {
      await qc.invalidateQueries({ predicate: (q) => !GLOBAL_KEYS.has(String(q.queryKey[0])) });
      toast.success('All data cleared', { description: 'Hidden from the app and kept in your records. Your team and settings stay.' });
    },
    onError: (err) => toast.error('Could not clear the data', { description: err.message }),
  });
};

/**
 * Owner only: delete an inventory. It is marked deleted (kept in the database) and disappears for the whole team.
 * Deleting the one you're in moves you to another, or to setting one up when none are left.
 */
const useDeleteBusiness = () => {
  const qc = useQueryClient();
  return useMutation<{ ok: true }, ApiError, { id: string; name: string }>({
    mutationFn: ({ id }) => Delete(`/businesses/${id}`, { data: { confirm: CONFIRM_DELETE_WORD } }),
    onSuccess: async (_, { id, name }) => {
      const left = (await ListMine()).filter((b) => b.id !== id);
      if (sessionState.GetBusinessId() === id) SelectBusiness(qc, left[0]?.id ?? null);
      await qc.invalidateQueries({ queryKey: businessesKeys.mine() });
      toast.success(`${name} deleted`, { description: 'It no longer shows for anyone. Its records are kept.' });
    },
    onError: (err) => toast.error('Inventory not deleted', { description: err.message }),
  });
};

export const businessesService = {
  businessesKeys,
  ListMine,
  SelectBusiness,
  useBusinessId,
  useGetMyBusinesses,
  useGetTemplates,
  useGetCurrentBusiness,
  useBusiness,
  useCreateBusiness,
  useCreateBusinesses,
  useUpdateBusiness,
  useRenameBusiness,
  useResetData,
  useDeleteBusiness,
};
