import { useState } from 'react';
import type { PageParamsType } from '@/frontend/services/request';

export const PAGE_SIZES = [10, 25, 50, 100];
export const DEFAULT_PAGE_SIZE = 25;

export type PaginationType = PageParamsType & {
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
};

/**
 * Page and page size for a paged list. Pass the list's filters as `resetOn`: when they change the list goes back to
 * page 1 (a page 4 of the old filters means nothing for the new ones). Changing the page size also starts again at 1.
 */
export const usePagination = (resetOn: unknown, initialSize = DEFAULT_PAGE_SIZE): PaginationType => {
  const [page, setPage] = useState(1);
  const [pageSize, setSize] = useState(initialSize);
  const key = JSON.stringify(resetOn ?? null);
  const [seen, setSeen] = useState(key);
  // Reset during render (React's "adjust state when a prop changes"), so the stale page is never fetched.
  if (key !== seen) {
    setSeen(key);
    setPage(1);
  }
  return {
    page,
    pageSize,
    setPage,
    setPageSize: (size) => {
      setSize(size);
      setPage(1);
    },
  };
};
