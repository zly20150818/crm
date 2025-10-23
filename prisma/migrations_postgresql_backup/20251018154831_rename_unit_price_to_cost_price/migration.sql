/*
  Warnings:

  - You are about to drop the column `unitPrice` on the `Product` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Product" DROP COLUMN "unitPrice",
ADD COLUMN     "costPrice" DOUBLE PRECISION NOT NULL DEFAULT 0.0;
