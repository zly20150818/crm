-- AlterTable
ALTER TABLE "DestinationPort" ADD COLUMN     "isCommon" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "OriginPort" ADD COLUMN     "isCommon" BOOLEAN NOT NULL DEFAULT false;
