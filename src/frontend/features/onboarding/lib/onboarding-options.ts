import type { KeyboardEvent } from 'react';
import type { BusinessTypeEnum } from '@/frontend/features/businesses/types';

export const SCENE: Record<BusinessTypeEnum, string> = {
  RETAIL: '/landing/scenarios/picking.jpg',
  CAFE: '/landing/scenarios/cafe.jpg',
  TRADES: '/landing/scenarios/trades.jpg',
};

const ARROWS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** Goes on a radiogroup: arrow keys move to the next option and select it, as native radios do. */
export const MoveRadio = (e: KeyboardEvent<HTMLElement>) => {
  const step = ARROWS[e.key];
  if (!step) return;
  e.preventDefault();
  const radios = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')];
  const next = radios[(radios.indexOf(e.target as HTMLElement) + step + radios.length) % radios.length];
  next.focus();
  next.click();
};
