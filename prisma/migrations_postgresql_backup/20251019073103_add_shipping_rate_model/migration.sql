-- CreateEnum
CREATE TYPE "ContainerType" AS ENUM ('LCL', 'FCL_20FT', 'FCL_40FT', 'FCL_40FT_HC', 'AIR_CARGO');

-- CreateTable
CREATE TABLE "ShippingRate" (
    "id" TEXT NOT NULL,
    "originPortId" TEXT NOT NULL,
    "destinationPortId" TEXT NOT NULL,
    "shippingMethodId" TEXT NOT NULL,
    "containerType" "ContainerType" NOT NULL,
    "weightLimit" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "volumeLimit" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "baseRate" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "fuelSurcharge" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "handlingFee" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "validFrom" TIMESTAMP(3) NOT NULL,
    "validTo" TIMESTAMP(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShippingRate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ShippingRate_originPortId_destinationPortId_shippingMethodI_idx" ON "ShippingRate"("originPortId", "destinationPortId", "shippingMethodId");

-- AddForeignKey
ALTER TABLE "ShippingRate" ADD CONSTRAINT "ShippingRate_originPortId_fkey" FOREIGN KEY ("originPortId") REFERENCES "OriginPort"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShippingRate" ADD CONSTRAINT "ShippingRate_destinationPortId_fkey" FOREIGN KEY ("destinationPortId") REFERENCES "DestinationPort"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShippingRate" ADD CONSTRAINT "ShippingRate_shippingMethodId_fkey" FOREIGN KEY ("shippingMethodId") REFERENCES "ShippingMethod"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
