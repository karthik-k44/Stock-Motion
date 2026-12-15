import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { EmptyState, ErrorState, SkeletonRows } from '@/frontend/components/feedback';
import { PageHeader } from '@/frontend/components/layout';
import { TablePagination } from '@/frontend/components/pagination';
import { Badge } from '@/frontend/components/ui/badge';
import { Button } from '@/frontend/components/ui/button';
import { Card, CardContent } from '@/frontend/components/ui/card';
import { toast } from '@/frontend/components/ui/sonner';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/frontend/components/ui/table';
import { paths } from '@/frontend/config/paths';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { usePagination } from '@/frontend/hooks/use-pagination';
import { InvoiceDocument } from './components/InvoiceDocument';
import { FormatMoney, Inventories, INTERVAL_LABEL } from './lib/billing-format';
import { PeriodText, ShortDate } from './lib/invoice-format';
import { DownloadInvoicePdf } from './lib/invoice-pdf';
import { billingService } from './services';
import { InvoiceStatusTypeEnum, type InvoiceResponseType } from './types';

const useDownload = () => {
  const [busy, setBusy] = useState<string | null>(null);
  const download = async (invoice: InvoiceResponseType) => {
    setBusy(invoice.id);
    try {
      await DownloadInvoicePdf(invoice);
    } catch (err) {
      toast.error('Couldn’t download the invoice', { description: err instanceof Error ? err.message : 'Try again' });
    } finally {
      setBusy(null);
    }
  };
  return { busy, download };
};

const InvoiceList = () => {
  const navigate = useNavigate();
  const pagination = usePagination(null);
  const invoices = billingService.useGetInvoicesPage(pagination);
  const { busy, download } = useDownload();

  if (invoices.isPending) return <SkeletonRows rows={4} label="Loading invoices" />;
  if (invoices.isError) return <ErrorState message={invoices.error.message} onRetry={() => invoices.refetch()} />;
  if (!invoices.data.total) {
    return (
      <Card>
        <CardContent>
          <EmptyState
            icon="receipt"
            title="No invoices yet"
            action={
              <Button onClick={() => navigate(paths.billing)}>
                Go to billing
              </Button>
            }
          >
            An invoice appears here each time you pay for your plan.
          </EmptyState>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="px-0">
        <Table>
          <TableCaption className="sr-only">Your invoices, newest first</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Invoice</TableHead>
              <TableHead scope="col">Paid on</TableHead>
              <TableHead scope="col">Plan</TableHead>
              <TableHead scope="col">Service period</TableHead>
              <TableHead scope="col" className="num">
                Amount
              </TableHead>
              <TableHead scope="col">Status</TableHead>
              <TableHead scope="col">
                <span className="sr-only">Download</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.data.rows.map((inv) => (
              <TableRow key={inv.id}>
                <TableHead scope="row">
                  <Link to={paths.invoice(inv.id)} className="font-mono font-semibold text-ink underline-offset-2 hover:underline">
                    {inv.id}
                  </Link>
                </TableHead>
                <TableCell>{ShortDate(inv.paidAt)}</TableCell>
                <TableCell>
                  {inv.plan.name} · {Inventories(inv.quantity)} · {INTERVAL_LABEL[inv.interval]}
                </TableCell>
                <TableCell className="whitespace-nowrap">{PeriodText(inv)}</TableCell>
                <TableCell className="num font-semibold">{FormatMoney(inv.amountMinor, inv.currency)}</TableCell>
                <TableCell>
                  <Badge variant={inv.status === InvoiceStatusTypeEnum.PAID ? 'good' : 'neutral'} dot>{inv.status === InvoiceStatusTypeEnum.PAID ? 'Paid' : 'Refunded'}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="ghost" icon="download" loading={busy === inv.id} onClick={() => void download(inv)} aria-label={`Download invoice ${inv.id} as PDF`}>
                    PDF
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination pagination={pagination} total={invoices.data.total} noun="invoices" />
      </CardContent>
    </Card>
  );
};

const InvoiceDetail = ({ id }: { id: string }) => {
  const invoice = billingService.useGetInvoice(id);
  const { busy, download } = useDownload();
  if (invoice.isPending) return <SkeletonRows rows={6} label="Loading invoice" />;
  if (invoice.isError) return <ErrorState message={invoice.error.message} onRetry={() => invoice.refetch()} />;
  return (
    <div className="grid max-w-4xl gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to={paths.invoices} className="text-sm font-semibold text-ink-2 hover:text-ink">
          ← All invoices
        </Link>
        <Button loading={busy === invoice.data.id} onClick={() => void download(invoice.data)}>
          Download PDF
        </Button>
      </div>
      <InvoiceDocument invoice={invoice.data} />
    </div>
  );
};

export const Invoices = () => {
  const { id } = useParams();
  useDocumentTitle(id ? `Invoice ${id}` : 'Invoices');
  return (
    <div className="page">
      <PageHeader title={id ? `Invoice ${id}` : 'Invoices'} description="A record of every payment for your plan. Download any invoice as a PDF for your accounts." />
      {id ? <InvoiceDetail id={id} /> : <InvoiceList />}
    </div>
  );
};
