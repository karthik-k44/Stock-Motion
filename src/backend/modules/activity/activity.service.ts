import type { PageType } from '@/backend/common/utils/pagination';
import { db } from '@/backend/db/client';
import type { ActivityResponseType } from '@/backend/types/activity';
import type { ScopeType } from '@/backend/types/business';
import { ToActivityResponse } from './activity.mapper';
import { activityRepository } from './activity.repository';
import type { ListActivityQuery } from './activity.validators';

const List = async (scope: ScopeType, filters: ListActivityQuery, page?: PageType): Promise<ActivityResponseType[]> => {
  return (await activityRepository.List(db, scope.businessId, filters, page)).map(ToActivityResponse);
};

const Count = (scope: ScopeType, filters: ListActivityQuery): Promise<number> => activityRepository.Count(db, scope.businessId, filters);

export const activityService = { List, Count };
