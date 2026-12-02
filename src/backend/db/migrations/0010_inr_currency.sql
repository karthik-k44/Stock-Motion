ALTER TABLE "businesses" ALTER COLUMN "currency" SET DEFAULT 'INR';--> statement-breakpoint
-- Every business counts in Indian rupees for now (BUSINESS_CURRENCY); amounts are kept as they are, only the label changes.
UPDATE "businesses" SET "currency" = 'INR' WHERE "currency" <> 'INR';
