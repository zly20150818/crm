-- AlterTable
ALTER TABLE "Quotation" ADD COLUMN     "destinationPortId" TEXT,
ADD COLUMN     "originPortId" TEXT;

-- CreateTable
CREATE TABLE "OriginPort" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "country" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OriginPort_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DestinationPort" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "country" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DestinationPort_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaypalConfig" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "clientId" TEXT NOT NULL,
    "clientSecret" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaypalConfig_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OriginPort_name_key" ON "OriginPort"("name");

-- CreateIndex
CREATE UNIQUE INDEX "DestinationPort_name_key" ON "DestinationPort"("name");

-- CreateIndex
CREATE UNIQUE INDEX "PaypalConfig_email_key" ON "PaypalConfig"("email");

-- AddForeignKey
ALTER TABLE "Quotation" ADD CONSTRAINT "Quotation_originPortId_fkey" FOREIGN KEY ("originPortId") REFERENCES "OriginPort"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Quotation" ADD CONSTRAINT "Quotation_destinationPortId_fkey" FOREIGN KEY ("destinationPortId") REFERENCES "DestinationPort"("id") ON DELETE SET NULL ON UPDATE CASCADE;
