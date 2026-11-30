CREATE TYPE "public"."catalog_refresh_status" AS ENUM('running', 'succeeded', 'failed');--> statement-breakpoint
CREATE TABLE "catalog_refreshes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"status" "catalog_refresh_status" DEFAULT 'running' NOT NULL,
	"started_by" uuid,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"finished_at" timestamp,
	"result" jsonb,
	"error" text
);
--> statement-breakpoint
ALTER TABLE "catalog_refreshes" ADD CONSTRAINT "catalog_refreshes_started_by_users_id_fk" FOREIGN KEY ("started_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "catalog_refreshes_one_running" ON "catalog_refreshes" USING btree ("status") WHERE "catalog_refreshes"."status" = 'running';