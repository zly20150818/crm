/*
  Warnings:

  - A unique constraint covering the columns `[abbreviation]` on the table `PaymentTerm` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "PaymentTerm" ADD COLUMN     "abbreviation" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "PaymentTerm_abbreviation_key" ON "PaymentTerm"("abbreviation");