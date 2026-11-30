CREATE TABLE "card_price_history" (
	"print_id" uuid NOT NULL,
	"market" text NOT NULL,
	"priced_on" date NOT NULL,
	"trend" integer NOT NULL,
	"low" integer,
	CONSTRAINT "card_price_history_print_id_market_priced_on_pk" PRIMARY KEY("print_id","market","priced_on")
);
--> statement-breakpoint
ALTER TABLE "card_price_history" ADD CONSTRAINT "card_price_history_print_id_card_prints_id_fk" FOREIGN KEY ("print_id") REFERENCES "public"."card_prints"("id") ON DELETE cascade ON UPDATE no action;