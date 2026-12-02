import type { ComponentProps } from 'react';
import { Cn } from '@/frontend/lib/utils';

type ScrollBoxProps = ComponentProps<'div'> & {
  axis?: 'y' | 'x' | 'both';
};

const AXIS = { y: 'overflow-y-auto overflow-x-hidden', x: 'overflow-x-auto overflow-y-hidden', both: 'overflow-auto' } as const;

/**
 * A box that scrolls inside its own height (give it one with `className`, e.g. `max-h-96`), with the app's thin
 * orange scrollbar (styles/scrollbar.css). `min-h-0` lets it shrink inside a flex column instead of growing.
 */
export const ScrollBox = ({ axis = 'y', className, ...rest }: ScrollBoxProps) => (
  <div className={Cn('min-h-0 overscroll-contain', AXIS[axis], className)} {...rest} />
);
