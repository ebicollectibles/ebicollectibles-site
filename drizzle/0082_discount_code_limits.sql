ALTER TABLE "referral_codes" ADD COLUMN "kind" text DEFAULT 'referral' NOT NULL;--> statement-breakpoint
ALTER TABLE "referral_codes" ADD COLUMN "restricted_email" text;--> statement-breakpoint
ALTER TABLE "referral_codes" ADD COLUMN "max_uses" integer;--> statement-breakpoint
ALTER TABLE "referral_codes" ADD COLUMN "first_order_only" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "referral_codes" ADD COLUMN "expires_at" timestamp with time zone;