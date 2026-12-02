ALTER TABLE "suppliers" DROP CONSTRAINT "suppliers_business_id_name_key";--> statement-breakpoint
ALTER TABLE "items" DROP CONSTRAINT "items_business_id_sku_key";--> statement-breakpoint
ALTER TABLE "businesses" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "customers" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "suppliers" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "deliveries" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
CREATE UNIQUE INDEX "suppliers_business_id_name_key" ON "suppliers" USING btree ("business_id","name") WHERE "suppliers"."deleted_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "items_business_id_sku_key" ON "items" USING btree ("business_id","sku") WHERE "items"."archived_at" IS NULL;--> statement-breakpoint
-- Deleted orders and deliveries ("Clear all data" or a deleted inventory) no longer reserve stock or count as incoming.
CREATE OR REPLACE VIEW item_views AS
WITH reserved AS (
  SELECT COALESCE(c.component_id, ol.item_id) AS item_id,
         SUM((ol.qty - ol.done) * COALESCE(c.qty, 1)) AS reserved
  FROM order_lines ol
  JOIN orders o ON o.id = ol.order_id
  JOIN items li ON li.id = ol.item_id
  LEFT JOIN item_components c ON c.parent_id = ol.item_id
  WHERE o.reserves AND o.deleted_at IS NULL AND (c.component_id IS NOT NULL OR li.kind = 'STOCK')
  GROUP BY 1
),
incoming AS (
  SELECT dl.item_id, SUM(dl.expected) AS incoming
  FROM delivery_lines dl JOIN deliveries d ON d.id = dl.delivery_id
  WHERE d.status <> 'RECEIVED' AND d.deleted_at IS NULL
  GROUP BY dl.item_id
),
stock AS (
  SELECT i.*,
         COALESCE(r.reserved, 0)::int AS reserved,
         COALESCE(inc.incoming, 0)::int AS incoming,
         GREATEST(i.on_hand - COALESCE(r.reserved, 0), 0)::int AS stock_available
  FROM items i
  LEFT JOIN reserved r ON r.item_id = i.id
  LEFT JOIN incoming inc ON inc.item_id = i.id
),
made AS (
  SELECT c.parent_id, MIN(s.stock_available / c.qty)::int AS can_make
  FROM item_components c JOIN stock s ON s.id = c.component_id
  GROUP BY c.parent_id
)
SELECT
  s.id, s.business_id, s.sku, s.name, s.category, s.unit, s.kind, s.on_hand, s.reorder_level,
  s.cost, s.price, s.location, s.supplier_id, s.reserved, s.incoming,
  CASE WHEN s.kind = 'MADE' THEN COALESCE(m.can_make, 0) ELSE s.stock_available END AS available,
  CASE
    WHEN s.kind = 'SERVICE' THEN 'IN_STOCK'
    WHEN s.kind = 'MADE' THEN
      CASE WHEN COALESCE(m.can_make, 0) = 0 THEN 'OUT' WHEN m.can_make <= s.reorder_level THEN 'LOW' ELSE 'IN_STOCK' END
    WHEN s.on_hand <= 0 THEN 'OUT'
    WHEN s.stock_available <= s.reorder_level THEN 'LOW'
    ELSE 'IN_STOCK'
  END AS status
FROM stock s
LEFT JOIN made m ON m.parent_id = s.id
WHERE s.archived_at IS NULL;
