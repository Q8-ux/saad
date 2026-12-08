ALTER TABLE `management_memo_requests` ADD `workflow_stage` text DEFAULT 'init' NOT NULL
  CHECK (`workflow_stage` IN ('init', 'sources', 'generate', 'review', 'save'));
--> statement-breakpoint
UPDATE `management_memo_requests`
SET `workflow_stage` = CASE WHEN `status` = 'running' THEN 'init' ELSE 'save' END;
