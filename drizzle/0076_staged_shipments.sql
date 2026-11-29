CREATE TABLE "staged_shipment_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"staged_shipment_id" uuid NOT NULL,
	"order_id" uuid NOT NULL,
	"order_item_id" uuid NOT NULL,
	"qty" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "staged_shipments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"carrier" text,
	"tracking_number" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "staged_shipment_items" ADD CONSTRAINT "staged_shipment_items_staged_shipment_id_staged_shipments_id_fk" FOREIGN KEY ("staged_shipment_id") REFERENCES "public"."staged_shipments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "staged_shipment_items" ADD CONSTRAINT "staged_shipment_items_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "staged_shipment_items" ADD CONSTRAINT "staged_shipment_items_order_item_id_order_items_id_fk" FOREIGN KEY ("order_item_id") REFERENCES "public"."order_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "staged_shipments" ADD CONSTRAINT "staged_shipments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "staged_shipment_items_staged_shipment_id_idx" ON "staged_shipment_items" USING btree ("staged_shipment_id");--> statement-breakpoint
CREATE INDEX "staged_shipment_items_order_id_idx" ON "staged_shipment_items" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "staged_shipments_order_id_idx" ON "staged_shipments" USING btree ("order_id");