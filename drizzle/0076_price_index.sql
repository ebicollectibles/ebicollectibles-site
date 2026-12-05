CREATE TABLE IF NOT EXISTS "price_snapshots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"watch_item_id" uuid NOT NULL,
	"taken_at" timestamp with time zone DEFAULT now() NOT NULL,
	"source" text DEFAULT 'asking' NOT NULL,
	"algo_version" text NOT NULL,
	"n_raw" integer NOT NULL,
	"n_clean" integer NOT NULL,
	"floor" numeric(10, 2),
	"market" numeric(10, 2),
	"p25" numeric(10, 2),
	"p75" numeric(10, 2),
	"confidence" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "price_watch_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"set_name" text,
	"kind" text DEFAULT 'card' NOT NULL,
	"product_id" text,
	"query" text NOT NULL,
	"required_words" text DEFAULT '' NOT NULL,
	"exclude_words" text DEFAULT '' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "price_snapshots" ADD CONSTRAINT "price_snapshots_watch_item_id_price_watch_items_id_fk" FOREIGN KEY ("watch_item_id") REFERENCES "public"."price_watch_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "price_watch_items" ADD CONSTRAINT "price_watch_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "price_snapshots_watch_item_taken_at_idx" ON "price_snapshots" USING btree ("watch_item_id","taken_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "price_watch_items_product_id_idx" ON "price_watch_items" USING btree ("product_id");