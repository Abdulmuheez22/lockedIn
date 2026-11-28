
CREATE TABLE "documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"uploaderId" uuid NOT NULL,
	"url" text NOT NULL,
	"public_id" text NOT NULL,
	"resource_type" text NOT NULL,
	"original_name" text NOT NULL,
	"mime_type" text NOT NULL,
	"size" integer NOT NULL,
	"file_hash" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
