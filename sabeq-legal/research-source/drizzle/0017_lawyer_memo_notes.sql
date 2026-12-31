CREATE TABLE IF NOT EXISTS `management_memo_lawyer_notes` (
  `id` text PRIMARY KEY NOT NULL,
  `request_id` text NOT NULL,
  `combined_text` text NOT NULL,
  `transcript_text` text DEFAULT '' NOT NULL,
  `before_hash` text NOT NULL,
  `before_revision` integer NOT NULL,
  `after_hash` text DEFAULT '' NOT NULL,
  `status` text NOT NULL,
  `error_code` text DEFAULT '' NOT NULL,
  `created_by` text NOT NULL,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  `completed_at` text,
  FOREIGN KEY (`request_id`) REFERENCES `management_memo_requests`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `management_memo_lawyer_notes_request_idx` ON `management_memo_lawyer_notes` (`request_id`, `created_at`);
