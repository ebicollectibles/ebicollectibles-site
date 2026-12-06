ALTER TABLE "price_listings_seen" ADD COLUMN IF NOT EXISTS "first_price" numeric(10, 2);--> statement-breakpoint
ALTER TABLE "price_listings_seen" ADD COLUMN IF NOT EXISTS "first_shipping" numeric(10, 2);--> statement-breakpoint
ALTER TABLE "price_listings_seen" ADD COLUMN IF NOT EXISTS "last_price" numeric(10, 2);--> statement-breakpoint
ALTER TABLE "price_listings_seen" ADD COLUMN IF NOT EXISTS "last_shipping" numeric(10, 2);