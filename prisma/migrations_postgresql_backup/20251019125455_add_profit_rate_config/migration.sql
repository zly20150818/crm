-- CreateTable
CREATE TABLE "ProfitRateConfig" (
    "id" TEXT NOT NULL,
    "tradeTerms" "TradeTerms" NOT NULL,
    "rate" DOUBLE PRECISION NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProfitRateConfig_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProfitRateConfig_tradeTerms_key" ON "ProfitRateConfig"("tradeTerms");
