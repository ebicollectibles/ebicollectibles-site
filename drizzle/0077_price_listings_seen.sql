CREATE TABLE IF NOT EXISTS "price_listings_seen" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"watch_item_id" uuid NOT NULL,
	"ebay_item_id" text NOT NULL,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"first_total" numeric(10, 2) NOT NULL,
	"last_total" numeric(10, 2) NOT NULL,
	"prev_total" numeric(10, 2),
	"price_changed_at" timestamp with time zone,
	"times_seen" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "price_listings_seen" ADD CONSTRAINT "price_listings_seen_watch_item_id_price_watch_items_id_fk" FOREIGN KEY ("watch_item_id") REFERENCES "public"."price_watch_items"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "price_listings_seen_item_listing_unique" ON "price_listings_seen" USING btree ("watch_item_id","ebay_item_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "price_listings_seen_item_last_seen_idx" ON "price_listings_seen" USING btree ("watch_item_id","last_seen_at");