CREATE TYPE "public"."card_language" AS ENUM('en', 'jp', 'fr');--> statement-breakpoint
CREATE TYPE "public"."set_kind" AS ENUM('booster', 'extra', 'premium', 'starter', 'promo', 'other');--> statement-breakpoint
CREATE TABLE "card_print_localizations" (
	"print_id" uuid NOT NULL,
	"language" "card_language" NOT NULL,
	"set_id" uuid NOT NULL,
	"name" text NOT NULL,
	"effect" text,
	"trigger" text,
	"types" text[] NOT NULL,
	"image_url" text NOT NULL,
	CONSTRAINT "card_print_localizations_print_id_language_pk" PRIMARY KEY("print_id","language")
);
--> statement-breakpoint
CREATE TABLE "card_prints" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"official_id" text NOT NULL,
	"card_id" uuid NOT NULL,
	"set_id" uuid NOT NULL,
	"variant" text NOT NULL,
	"rarity" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "card_prints_officialId_unique" UNIQUE("official_id")
);
--> statement-breakpoint
CREATE TABLE "cards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"category" text NOT NULL,
	"colors" text[] NOT NULL,
	"attributes" text[] NOT NULL,
	"cost" integer,
	"power" integer,
	"counter" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "cards_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "set_releases" (
	"set_id" uuid NOT NULL,
	"language" "card_language" NOT NULL,
	"pack_id" text NOT NULL,
	"name" text,
	CONSTRAINT "set_releases_set_id_language_pk" PRIMARY KEY("set_id","language")
);
--> statement-breakpoint
CREATE TABLE "sets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"code" text NOT NULL,
	"kind" "set_kind" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "sets_key_unique" UNIQUE("key")
);
--> statement-breakpoint
ALTER TABLE "card_print_localizations" ADD CONSTRAINT "card_print_localizations_print_id_card_prints_id_fk" FOREIGN KEY ("print_id") REFERENCES "public"."card_prints"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "card_print_localizations" ADD CONSTRAINT "card_print_localizations_set_id_sets_id_fk" FOREIGN KEY ("set_id") REFERENCES "public"."sets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "card_prints" ADD CONSTRAINT "card_prints_card_id_cards_id_fk" FOREIGN KEY ("card_id") REFERENCES "public"."cards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "card_prints" ADD CONSTRAINT "card_prints_set_id_sets_id_fk" FOREIGN KEY ("set_id") REFERENCES "public"."sets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "set_releases" ADD CONSTRAINT "set_releases_set_id_sets_id_fk" FOREIGN KEY ("set_id") REFERENCES "public"."sets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "card_print_localizations_set_id_language_index" ON "card_print_localizations" USING btree ("set_id","language");--> statement-breakpoint
CREATE INDEX "card_print_localizations_language_name_index" ON "card_print_localizations" USING btree ("language","name");--> statement-breakpoint
CREATE INDEX "card_prints_set_id_index" ON "card_prints" USING btree ("set_id");--> statement-breakpoint
CREATE INDEX "card_prints_card_id_index" ON "card_prints" USING btree ("card_id");