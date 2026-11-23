ALTER TABLE "module_config_audit" ADD COLUMN "pusher_left_kick" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "module_config_audit" ADD COLUMN "pusher_right_kick" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "module_configs" ADD COLUMN "pusher_left_kick" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "module_configs" ADD COLUMN "pusher_right_kick" integer DEFAULT 0 NOT NULL;