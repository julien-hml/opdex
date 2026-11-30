CREATE TABLE "card_price_overrides" (
	"print_id" uuid NOT NULL,
	"market" text NOT NULL,
	"cardmarket_product_id" integer NOT NULL,
	"cardmarket_path" text,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "card_price_overrides_print_id_market_pk" PRIMARY KEY("print_id","market")
);
--> statement-breakpoint
ALTER TABLE "card_price_overrides" ADD CONSTRAINT "card_price_overrides_print_id_card_prints_id_fk" FOREIGN KEY ("print_id") REFERENCES "public"."card_prints"("id") ON DELETE cascade ON UPDATE no action;