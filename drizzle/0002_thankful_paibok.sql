CREATE TABLE `adClicks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`impressionId` int NOT NULL,
	`configId` int NOT NULL,
	`userId` int,
	`sessionId` varchar(100) NOT NULL,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `adClicks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `adConfigs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`type` enum('inline','popup','fullscreen','banner') NOT NULL,
	`placement` varchar(100) NOT NULL,
	`enabled` boolean NOT NULL DEFAULT true,
	`adSenseSlotId` varchar(100),
	`frequency` int DEFAULT 5,
	`delay` int DEFAULT 0,
	`cooldown` int DEFAULT 3600000,
	`targetPages` text,
	`excludePages` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `adConfigs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `adImpressions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`configId` int NOT NULL,
	`userId` int,
	`sessionId` varchar(100) NOT NULL,
	`pageUrl` text NOT NULL,
	`userAgent` text,
	`ipAddress` varchar(45),
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `adImpressions_id` PRIMARY KEY(`id`)
);
