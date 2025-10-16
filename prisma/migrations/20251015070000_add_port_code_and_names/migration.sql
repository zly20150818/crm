-- Drop the country column from OriginPort table
-- Since there are existing values, we'll drop the column directly
ALTER TABLE "OriginPort" DROP COLUMN "country";

-- Add new columns to OriginPort table
ALTER TABLE "OriginPort" ADD COLUMN "name_en" TEXT;
ALTER TABLE "OriginPort" ADD COLUMN "code" TEXT;
ALTER TABLE "OriginPort" ADD COLUMN "city" TEXT;
ALTER TABLE "OriginPort" ADD COLUMN "province" TEXT;

-- Add new columns to DestinationPort table
ALTER TABLE "DestinationPort" ADD COLUMN "name_en" TEXT;
ALTER TABLE "DestinationPort" ADD COLUMN "code" TEXT;
ALTER TABLE "DestinationPort" ADD COLUMN "city" TEXT;

-- Create unique index for code column on OriginPort table
CREATE UNIQUE INDEX "OriginPort_code_key" ON "OriginPort"("code");

-- Create unique index for code column on DestinationPort table
CREATE UNIQUE INDEX "DestinationPort_code_key" ON "DestinationPort"("code");