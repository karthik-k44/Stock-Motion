import { useState } from 'react';
import { Navigate } from 'react-router';
import { Button } from '@/frontend/components/button';
import { PageHeader } from '@/frontend/components/layout';
import { ConfirmDelete } from '@/frontend/components/modal';
import { paths } from '@/frontend/config/paths';
import { businessesService } from '@/frontend/features/businesses/services';
import { BaseRoleTypeEnum, IsManagementRole } from '@/frontend/features/businesses/types';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { BusinessDetailsCard } from './components/BusinessDetailsCard';
import { CategoriesCard } from './components/CategoriesCard';
import { LocationsCard } from './components/LocationsCard';
import { SettingsSection } from './components/SettingsSection';

export const Settings = () => {
  useDocumentTitle('Settings');
  const business = businessesService.useBusiness();
  const reset = businessesService.useResetData();
  const [confirming, setConfirming] = useState(false);
  if (!IsManagementRole(business.role)) return <Navigate to={paths.dashboard} replace />;
  const { labels } = business.template;

  return (
    <div className="page">
      <PageHeader title="Settings" description={`How ${business.name} is set up. Changes apply to everyone on the team straight away.`} />
      <div className="max-w-5xl">
        <SettingsSection id="general" title="General" description="The name everyone on the team sees. The kind of business and the currency are fixed.">
          <BusinessDetailsCard />
        </SettingsSection>
        <SettingsSection
          id="categories"
          title="Categories"
          description={`Group and colour your ${labels.items.toLowerCase()}. A category can be removed once nothing uses it.`}
        >
          <CategoriesCard />
        </SettingsSection>
        <SettingsSection
          id="storage"
          title={labels.locations}
          description={`Where stock lives. Your zones came from the template; add more ${labels.location.toLowerCase()}s to any of them.`}
        >
          <LocationsCard />
        </SettingsSection>
        {business.role === BaseRoleTypeEnum.OWNER && (
          <SettingsSection id="danger" title="Danger zone" description="Owners only. Cleared records are kept, but they no longer show anywhere in the app." danger>
            <div className="card flex flex-wrap items-center justify-between gap-4 border border-danger/30">
              <div className="min-w-0 flex-1 basis-64">
                <p className="m-0 text-sm font-semibold text-ink">Clear all data</p>
                <p className="m-0 mt-1 text-[13px] text-muted-foreground">
                  Hides every {labels.item.toLowerCase()}, {labels.order.toLowerCase()}, delivery, customer and supplier in this inventory. They are kept in your records,
                  not erased. The team, settings and history stay.
                </p>
              </div>
              <Button variant="danger" icon="trash" loading={reset.isPending} onClick={() => setConfirming(true)}>
                Clear all data
              </Button>
            </div>
            {confirming && (
              <ConfirmDelete
                open
                title="Clear all data?"
                description={
                  <>
                    Every {labels.item.toLowerCase()}, {labels.order.toLowerCase()}, delivery, customer and supplier in <strong className="text-ink">{business.name}</strong>{' '}
                    stops showing. Nothing is erased — the records are kept.
                  </>
                }
                confirmLabel="Clear all data"
                loading={reset.isPending}
                onConfirm={() => reset.mutate(undefined, { onSuccess: () => setConfirming(false) })}
                onClose={() => setConfirming(false)}
              />
            )}
          </SettingsSection>
        )}
      </div>
    </div>
  );
};
