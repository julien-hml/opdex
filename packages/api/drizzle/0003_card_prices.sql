CREATE TABLE "card_prices" (
	"print_id" uuid PRIMARY KEY NOT NULL,
	"cardmarket_product_id" integer NOT NULL,
	"low" integer,
	"trend" integer,
	"avg1" integer,
	"avg7" integer,
	"avg30" integer,
	"priced_at" timestamp NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "card_prices" ADD CONSTRAINT "card_prices_print_id_card_prints_id_fk" FOREIGN KEY ("print_id") REFERENCES "public"."card_prints"("id") ON DELETE cascade ON UPDATE no action;