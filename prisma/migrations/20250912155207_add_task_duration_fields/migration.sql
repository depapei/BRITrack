-- AlterTable
ALTER TABLE `task` ADD COLUMN `actualDuration` INTEGER NULL,
    ADD COLUMN `actualEnd` DATETIME(3) NULL,
    ADD COLUMN `actualStart` DATETIME(3) NULL,
    ADD COLUMN `estDuration` INTEGER NULL;
