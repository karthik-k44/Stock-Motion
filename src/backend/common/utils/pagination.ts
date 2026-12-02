import type { Response } from 'express';
import { z } from 'zod';

/**
 * Pagination for every list endpoint: `?page=2&pageSize=25`. It is opt-in — a list called without `page` returns every
 * row, as before (the live world, pickers and imports need whole lists). With `page`, the response is that page's rows
 * (still a plain JSON array — the API has no envelope) and the `X-Total-Count` header carries how many rows match.
 */
export const DEFAULT_PAGE_SIZE = 25;
export const MAX_PAGE_SIZE = 100;
export const TOTAL_COUNT_HEADER = 'X-Total-Count';

export const PageQuerySchema = z.object({
  page: z.coerce.number().int().min(1, 'Pages start at 1').optional(),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE, `At most ${MAX_PAGE_SIZE} rows a page`).default(DEFAULT_PAGE_SIZE),
});

export type PageType = { limit: number; offset: number };

export const PageOf = (query: unknown): PageType | undefined => {
  const { page, pageSize } = PageQuerySchema.parse(query);
  return page ? { limit: pageSize, offset: (page - 1) * pageSize } : undefined;
};

export const SendList = <T>(res: Response, rows: T[], total?: number): void => {
  if (total !== undefined) res.set(TOTAL_COUNT_HEADER, String(total));
  res.json(rows);
};
