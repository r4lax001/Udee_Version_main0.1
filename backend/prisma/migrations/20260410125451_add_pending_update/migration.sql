-- AlterTable
ALTER TABLE `Property` ADD COLUMN `pendingUpdate` JSON NULL,
    ADD COLUMN `updateRequested` BOOLEAN NOT NULL DEFAULT false;
