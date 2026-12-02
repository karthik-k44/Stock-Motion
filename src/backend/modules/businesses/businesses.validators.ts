import { z } from 'zod';
import { MAX_INVENTORIES } from '@/backend/modules/billing/plans';
import { BUSINESS_CURRENCY } from '@/backend/types/business';
import { BusinessTypeEnum } from '@/backend/types/template';

/** Only INR for now (see BUSINESS_CURRENCY): any other currency is refused, so it can't be set through the API either. */
export const CurrencySchema = z
  .string()
  .trim()
  .toUpperCase()
  .refine((v) => v === BUSINESS_CURRENCY, `Every business uses ${BUSINESS_CURRENCY} for now`);

export const CreateBusinessSchema = z.object({
  name: z.string().trim().min(1, 'Name your business').max(80),
  type: z.nativeEnum(BusinessTypeEnum, { errorMap: () => ({ message: 'Choose a business type' }) }),
  currency: CurrencySchema.default(BUSINESS_CURRENCY),
});
export type CreateBusinessInput = z.infer<typeof CreateBusinessSchema>;

/** Several inventories at once, right after choosing a plan: one per inventory paid for, all in one currency. */
export const CreateBusinessesSchema = z.object({
  currency: CurrencySchema.default(BUSINESS_CURRENCY),
  inventories: z
    .array(CreateBusinessSchema.pick({ name: true, type: true }))
    .min(1, 'Add at least one inventory')
    .max(MAX_INVENTORIES),
});
export type CreateBusinessesInput = z.infer<typeof CreateBusinessesSchema>;

export const UpdateBusinessSchema = z
  .object({
    name: z.string().trim().min(1, 'Name your business').max(80).optional(),
    currency: CurrencySchema.optional(),
  })
  .refine((v) => v.name !== undefined || v.currency !== undefined, 'Nothing to update');
export type UpdateBusinessInput = z.infer<typeof UpdateBusinessSchema>;

export const UpdateMemberSchema = z.object({ role: z.string().min(1, 'Choose a role') });
export type UpdateMemberInput = z.infer<typeof UpdateMemberSchema>;

export const AccountIdParamSchema = z.object({ accountId: z.string().min(1) });

/** Clearing data or deleting an inventory: the person typed "delete" to confirm, and the request says so. */
export const ConfirmDeleteSchema = z.object({
  confirm: z.literal('delete', { errorMap: () => ({ message: 'Type "delete" to confirm' }) }),
});
