CREATE TABLE "gifts" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"price" integer NOT NULL,
	"sale_price" integer,
	"category" text NOT NULL,
	"occasions" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"recipients" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"section" text NOT NULL,
	"personalized" boolean DEFAULT false NOT NULL,
	"express" boolean DEFAULT false NOT NULL,
	"express_fee" integer,
	"same_day" boolean DEFAULT false NOT NULL,
	"same_day_fee" integer,
	"editors_pick" boolean DEFAULT false NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"in_stock" boolean DEFAULT true NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	"store" text NOT NULL,
	"source_url" text DEFAULT '' NOT NULL,
	"photos" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"sample" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "photos" (
	"id" text PRIMARY KEY NOT NULL,
	"storage" text NOT NULL,
	"key" text NOT NULL,
	"url" text NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"bytes" integer NOT NULL,
	"gift_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "gifts_visible_idx" ON "gifts" USING btree ("visible","in_stock");--> statement-breakpoint
CREATE INDEX "photos_gift_idx" ON "photos" USING btree ("gift_id");