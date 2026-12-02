import type { PgSelect } from 'drizzle-orm/pg-core';
import type { PageType } from '@/backend/common/utils/pagination';

/**
 * Apply a page (LIMIT / OFFSET) to a select built with `.$dynamic()`; without a page the query is returned unchanged.
 * Paged lists must have a deterministic order (end the ORDER BY on a unique column) so rows never repeat or go
 * missing between pages.
 */
export const WithPage = <T extends PgSelect>(query: T, page?: PageType): T => (page ? query.limit(page.limit).offset(page.offset) : query);
