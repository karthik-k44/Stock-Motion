import { Mail, MapPin, Phone, type LucideIcon } from 'lucide-react';
import { Text } from '@/frontend/components/text';
import { Card } from '@/frontend/components/ui/card';
import { useDocumentTitle } from '@/frontend/hooks/use-document-title';
import { ContactForm } from './components/ContactForm';
import { CONTACT } from './lib/landing-content';
import { usePageMotion } from './lib/use-landing-motion';

const DETAILS: { icon: LucideIcon; label: string; value: string; href?: string }[] = [
  { icon: Mail, label: 'Email', value: CONTACT.email, href: `mailto:${CONTACT.email}` },
  { icon: Phone, label: 'Phone', value: CONTACT.phone, href: `tel:${CONTACT.phone.replace(/[^\d+]/g, '')}` },
  { icon: MapPin, label: 'Office', value: CONTACT.office },
];

export const Contact = () => {
  useDocumentTitle('Contact us');
  const motion = usePageMotion();
  return (
    <div ref={motion}>
      <section className="mx-auto grid max-w-300 gap-4 px-4 pt-[124px] pb-20 sm:px-6 lg:grid-cols-2" aria-label="Contact us">
        <div data-reveal className="grid gap-4 lg:grid-rows-[minmax(0,1fr)_auto]">
          <img
            src="/landing/scenarios/contact.jpg"
            alt="The StockMotion support team at their desks, one of them smiling on a headset call."
            width={1600}
            height={1000}
            decoding="async"
            className="block aspect-[16/10] h-auto w-full rounded-xl border border-line object-cover object-[32%_center] lg:aspect-auto lg:h-full"
          />
          <Card asChild className="m-0 grid list-none gap-5 rounded-xl border-line bg-white p-5 sm:p-6 shadow-none">
            <ul>
              {DETAILS.map((d) => {
                const DetailIcon = d.icon;
                return (
                  <li key={d.label} className="flex items-center gap-3.5">
                    <span className="grid size-10 flex-none place-items-center rounded-full bg-primary-50 text-primary-700" aria-hidden>
                      <DetailIcon className="size-[18px]" strokeWidth={1.7} />
                    </span>
                    <div className="min-w-0">
                      <Text variant="subheading">{d.label}</Text>
                      {d.href ? (
                        <a href={d.href} className="text-[13px] font-medium text-ink-2 no-underline hover:text-primary-700 hover:underline">
                          {d.value}
                        </a>
                      ) : (
                        <Text variant="small" weight="medium" tone="secondary">
                          {d.value}
                        </Text>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>

        <Card data-reveal className="block rounded-xl border-line bg-white p-6 sm:p-8 shadow-none">
          <Text variant="display" as="h1" weight="semibold">
            Get in touch
          </Text>
          <Text variant="lead" tone="secondary" className="mt-3 mb-7 text-[15px] sm:text-base">
            Our friendly team would love to hear from you.
          </Text>
          <ContactForm />
        </Card>
      </section>
    </div>
  );
};
