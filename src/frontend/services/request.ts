import type { AxiosRequestConfig } from 'axios';
import { httpClient } from './api';
import { ToApiError } from './api-error';
import { BusinessPath } from './session-state';

type Config = Pick<AxiosRequestConfig, 'params' | 'signal' | 'skipAuthRefresh' | 'data'>;

const run = async <T>(fn: () => Promise<{ data: T }>): Promise<T> => {
  try {
    return (await fn()).data;
  } catch (err) {
    throw ToApiError(err);
  }
};

export const Get = <T>(url: string, config?: Config) => run<T>(() => httpClient.get<T>(url, config));
export const Post = <T>(url: string, body?: unknown, config?: Config) => run<T>(() => httpClient.post<T>(url, body ?? {}, config));
export const Put = <T>(url: string, body?: unknown, config?: Config) => run<T>(() => httpClient.put<T>(url, body ?? {}, config));
export const Patch = <T>(url: string, body?: unknown, config?: Config) => run<T>(() => httpClient.patch<T>(url, body ?? {}, config));
export const Delete = <T>(url: string, config?: Config) => run<T>(() => httpClient.delete<T>(url, config));

export type PageParamsType = { page: number; pageSize: number };

/** One page of a list, and how many rows match in all (the API's `X-Total-Count` header). */
export type PageResultType<T> = { rows: T[]; total: number };

export const GetPage = async <T>(url: string, page: PageParamsType, config?: Config): Promise<PageResultType<T>> => {
  try {
    const res = await httpClient.get<T[]>(url, { ...config, params: { ...config?.params, ...page } });
    const total = Number(res.headers['x-total-count']);
    return { rows: res.data, total: Number.isFinite(total) ? total : res.data.length };
  } catch (err) {
    throw ToApiError(err);
  }
};

export const Biz = {
  Get: <T>(path: string, config?: Config) => Get<T>(BusinessPath(path), config),
  GetPage: <T>(path: string, page: PageParamsType, config?: Config) => GetPage<T>(BusinessPath(path), page, config),
  Post: <T>(path: string, body?: unknown, config?: Config) => Post<T>(BusinessPath(path), body, config),
  Put: <T>(path: string, body?: unknown, config?: Config) => Put<T>(BusinessPath(path), body, config),
  Patch: <T>(path: string, body?: unknown, config?: Config) => Patch<T>(BusinessPath(path), body, config),
  Delete: <T>(path: string, config?: Config) => Delete<T>(BusinessPath(path), config),
};
