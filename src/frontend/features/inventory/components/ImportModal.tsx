import { useState } from 'react';
import { FormField } from '@/frontend/components/form';
import { Alert, AlertDescription } from '@/frontend/components/ui/alert';
import { Button } from '@/frontend/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/frontend/components/ui/dialog';
import { Input } from '@/frontend/components/ui/input';
import { businessesService } from '@/frontend/features/businesses/services';
import { importsService } from '../services';
import type { ImportPreviewResponseType } from '../types';

const EXAMPLE = 'sku,name,category,unit,on_hand,reorder_level,cost,price,location,supplier';

export const ImportModal = ({ onClose }: { onClose: () => void }) => {
  const { template } = businessesService.useBusiness();
  const [csv, setCsv] = useState('');
  const [fileName, setFileName] = useState('');
  const [preview, setPreview] = useState<ImportPreviewResponseType | null>(null);
  const check = importsService.usePreviewImport();
  const commit = importsService.useCommitImport();
  const error = check.error ?? commit.error;

  const load = async (file: File | undefined) => {
    if (!file) return;
    setFileName(file.name);
    setPreview(null);
    const text = await file.text();
    setCsv(text);
    check.mutate(text, { onSuccess: setPreview });
  };

  const bad = preview?.rows.filter((r) => r.errors.length) ?? [];
  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{`Import ${template.labels.items.toLowerCase()} from CSV`}</DialogTitle>
          <DialogDescription>Columns: <span className="mono small">{EXAMPLE}</span>. Existing SKUs are updated; new ones are added; unknown categories and suppliers are created.</DialogDescription>
        </DialogHeader>
        <FormField id="import-file" label="CSV file" hint={fileName || 'Export from Excel or Google Sheets as CSV'}>
          <Input id="import-file" type="file" accept=".csv,text/csv" onChange={(e) => void load(e.target.files?.[0])} />
        </FormField>
        {check.isPending && <p className="muted" role="status">Checking every row…</p>}
        {error && <Alert variant="destructive"><AlertDescription>{error.message}</AlertDescription></Alert>}
        {preview && (
          <div className="import-summary" role="status">
            <p>
              <strong>{preview.creates}</strong> new · <strong>{preview.updates}</strong> updated
              {preview.errorCount > 0 && <> · <strong className="text-critical">{preview.errorCount} with problems</strong></>}
            </p>
            {(preview.newCategories.length > 0 || preview.newSuppliers.length > 0) && (
              <p className="muted small">
                Will add {[...preview.newCategories.map((c) => `category “${c}”`), ...preview.newSuppliers.map((s) => `supplier “${s}”`)].join(', ')}.
              </p>
            )}
            {bad.length > 0 && (
              <ul className="import-errors">
                {bad.slice(0, 12).map((r) => (
                  <li key={r.line}>
                    Line {r.line}{r.sku && <> · <span className="mono">{r.sku}</span></>}: {r.errors.join('; ')}
                  </li>
                ))}
                {bad.length > 12 && <li>…and {bad.length - 12} more</li>}
              </ul>
            )}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button icon="upload" disabled={!preview || preview.errorCount > 0} loading={commit.isPending} onClick={() => commit.mutate(csv, { onSuccess: onClose })}>
            {preview ? `Import ${preview.creates + preview.updates} rows` : 'Import'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
