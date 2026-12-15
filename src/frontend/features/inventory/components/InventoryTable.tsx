import { Button } from '@/frontend/components/ui/button';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/frontend/components/ui/table';
import { businessesService } from '@/frontend/features/businesses/services';
import { Cn } from '@/frontend/lib/utils';
import { CategoryColor } from '@/frontend/utils/category';
import { FormatMoney, FormatQty } from '@/frontend/utils/format';
import { categoriesService } from '../services';
import { ItemKindTypeEnum, type ItemResponseType } from '../types';
import { StockStatusBadge } from './StockStatusBadge';

type Props = { kind: ItemKindTypeEnum; items: ItemResponseType[]; selectedSku: string | null; onSelect: (sku: string) => void };

const initials = (name: string) => name.slice(0, 2).toUpperCase();

/** Stock items show on hand / reserved / available; made items how many can be made; services just a price. */
export const InventoryTable = ({ kind, items, selectedSku, onSelect }: Props) => {
  const business = businessesService.useBusiness();
  const { data: categories } = categoriesService.useGetCategories();
  const stocked = kind === ItemKindTypeEnum.STOCK;
  const made = kind === ItemKindTypeEnum.MADE;
  return (
    <Table layout="strips" containerProps={{ className: 'table-strips-wrap table-scroll', role: 'region', 'aria-label': 'Items', tabIndex: 0 }}>
      <TableCaption className="sr-only">Select a row to see details.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Item</TableHead>
          <TableHead scope="col">Category</TableHead>
          {stocked && <TableHead scope="col">{business.template.labels.location}</TableHead>}
          {stocked && <TableHead scope="col" className="num">On hand</TableHead>}
          {stocked && <TableHead scope="col" className="num">Reserved</TableHead>}
          {kind !== ItemKindTypeEnum.SERVICE && <TableHead scope="col" className="num">{made ? 'Can make' : 'Available'}</TableHead>}
          <TableHead scope="col" className="num">{stocked ? 'Unit cost' : 'Price'}</TableHead>
          {kind !== ItemKindTypeEnum.SERVICE && <TableHead scope="col">Status</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => {
          const color = CategoryColor(categories, item.category);
          return (
            <TableRow key={item.sku} className={Cn('row-click', selectedSku === item.sku && 'row-selected')} onClick={() => onSelect(item.sku)}>
              <TableHead scope="row" data-label="Item">
                <Button variant="unstyled" className="row-item" onClick={(e) => (e.stopPropagation(), onSelect(item.sku))}>
                  <span className="item-thumb" style={{ background: `color-mix(in srgb, ${color} 18%, white)` }} aria-hidden>
                    {initials(item.name)}
                  </span>
                  <span className="row-title">
                    <span className="cell-strong">{item.name}</span>
                    <span className="cell-sub mono">{item.sku}</span>
                  </span>
                </Button>
              </TableHead>
              <TableCell data-label="Category">
                <span className="cat">
                  <span className="cat-swatch" style={{ background: color }} aria-hidden />
                  {categoriesService.CategoryName(categories, item.category)}
                </span>
              </TableCell>
              {stocked && <TableCell data-label={business.template.labels.location} className="mono">{item.location ?? 'Not set'}</TableCell>}
              {stocked && <TableCell data-label="On hand" className="num">{FormatQty(item.onHand, item.unit)}</TableCell>}
              {stocked && <TableCell data-label="Reserved" className="num">{item.reserved ? FormatQty(item.reserved, item.unit) : 0}</TableCell>}
              {kind !== ItemKindTypeEnum.SERVICE && (
                <TableCell data-label={made ? 'Can make' : 'Available'} className="num cell-strong">
                  {made ? item.available : FormatQty(item.available, item.unit)}
                </TableCell>
              )}
              <TableCell data-label={stocked ? 'Unit cost' : 'Price'} className="num">
                {FormatMoney(stocked ? item.cost : item.price, business.currency)}
                {stocked && item.price > 0 && <span className="cell-sub">sells {FormatMoney(item.price, business.currency)}</span>}
              </TableCell>
              {kind !== ItemKindTypeEnum.SERVICE && (
                <TableCell data-label="Status">
                  <StockStatusBadge item={item} withExtras={stocked} />
                </TableCell>
              )}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
