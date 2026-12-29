CREATE TABLE IF NOT EXISTS `BlogCategory` (
    `name` VARCHAR(191) NOT NULL PRIMARY KEY
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT IGNORE INTO `BlogCategory` (`name`)
SELECT DISTINCT `category` FROM `BlogPost` WHERE `category` <> '';
