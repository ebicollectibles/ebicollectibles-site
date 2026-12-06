CREATE TABLE IF NOT EXISTS "price_latest_checks" (
	"watch_item_id" uuid PRIMARY KEY NOT NULL,
	"checked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"snapshot" jsonb NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "price_latest_checks" ADD CONSTRAINT "price_latest_checks_watch_item_id_price_watch_items_id_fk" FOREIGN KEY ("watch_item_id") REFERENCES "public"."price_watch_items"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null;
END $$;