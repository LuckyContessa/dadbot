CREATE TABLE IF NOT EXISTS `messages` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`discord_id` text NOT NULL,
	`channel_id` text NOT NULL,
	`server_id` text NOT NULL,
	`author` text NOT NULL,
	`content` text NOT NULL,
	`timestamp` numeric NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `tickets` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`reportMessageId` text NOT NULL,
	`reportingUserId` text NOT NULL,
	`status` text NOT NULL,
	`topic` text NOT NULL,
	`ticketChannelId` text,
	`archive` text,
	`confirmingUserId` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `messages_id_index` ON `messages` (`id`);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `tickets_reportmessageid_index` ON `tickets` (`reportMessageId`);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `tickets_ticketchannelid_index` ON `tickets` (`ticketChannelId`);