-- AlterTable
ALTER TABLE "Quotation" ADD COLUMN     "exporterInfoId" TEXT;

-- CreateTable
CREATE TABLE "ExporterInfo" (
    "id" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "companyAddress" TEXT NOT NULL,
    "contactPerson" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "customsCode" TEXT,
    "aeoCertification" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExporterInfo_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Quotation" ADD CONSTRAINT "Quotation_exporterInfoId_fkey" FOREIGN KEY ("exporterInfoId") REFERENCES "ExporterInfo"("id") ON DELETE SET NULL ON UPDATE CASCADE;
