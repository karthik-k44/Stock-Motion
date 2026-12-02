import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Biz, type PageParamsType, type PageResultType } from '@/frontend/services/request';
import type { ActivityResponseType, ListActivityParams } from '../types';

const activityKeys = {
  all: ['activity'] as const,
  lists: () => [...activityKeys.all, 'list'] as const,
  list: (filter: ListActivityParams) => [...activityKeys.lists(), filter] as const,
};

const useGetActivity = (filter: ListActivityParams) =>
  useQuery({
    queryKey: activityKeys.list(filter),
    queryFn: (): Promise<ActivityResponseType[]> => Biz.Get('/activity', { params: filter }),
    placeholderData: keepPreviousData,
  });

const useGetActivityPage = (filter: ListActivityParams, page: PageParamsType) =>
  useQuery({
    queryKey: [...activityKeys.list(filter), page] as const,
    queryFn: (): Promise<PageResultType<ActivityResponseType>> => Biz.GetPage('/activity', page, { params: filter }),
    placeholderData: keepPreviousData,
  });

export const activityService = { activityKeys, useGetActivity, useGetActivityPage };
