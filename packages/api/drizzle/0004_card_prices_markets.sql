-- Prices were matched in the Japanese expansion for every language: drop them,
-- the next price sync stores one row per market ("en", "jp").
DELETE FROM "card_prices";--> statement-breakpoint
ALTER TABLE "card_prices" DROP CONSTRAINT "card_prices_pkey";--> statement-breakpoint
ALTER TABLE "card_prices" ADD COLUMN "market" text NOT NULL;--> statement-breakpoint
ALTER TABLE "card_prices" ADD CONSTRAINT "card_prices_print_id_market_pk" PRIMARY KEY("print_id","market");
