CREATE TABLE `analyses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectName` varchar(160) NOT NULL,
	`complexity` int NOT NULL,
	`teamSize` int NOT NULL,
	`repeatability` int NOT NULL,
	`qualitySensitivity` int NOT NULL,
	`deliveryPressure` int NOT NULL,
	`qualityScore` float NOT NULL,
	`speedScore` float NOT NULL,
	`balanceScore` float NOT NULL,
	`automationShare` int NOT NULL,
	`manualShare` int NOT NULL,
	`strategy` varchar(80) NOT NULL,
	`confidence` int NOT NULL,
	`rationale` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `analyses_id` PRIMARY KEY(`id`)
);
