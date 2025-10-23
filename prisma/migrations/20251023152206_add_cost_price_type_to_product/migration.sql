-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sku" TEXT NOT NULL,
    "categoryId" TEXT,
    "weight" REAL,
    "volume" REAL,
    "packagingInfo" TEXT,
    "certifications" TEXT DEFAULT '[]',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "description" TEXT,
    "description_en" TEXT,
    "name" TEXT NOT NULL,
    "name_en" TEXT NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'PCS',
    "images" TEXT DEFAULT '[]',
    "hsCode" TEXT,
    "specifications" TEXT,
    "costPrice" REAL NOT NULL DEFAULT 0.0,
    "costPriceType" TEXT NOT NULL DEFAULT 'EXCLUDE_TAX',
    CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "ProductCategory" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Product" ("categoryId", "certifications", "costPrice", "createdAt", "description", "description_en", "hsCode", "id", "images", "isActive", "name", "name_en", "notes", "packagingInfo", "sku", "specifications", "unit", "updatedAt", "volume", "weight") SELECT "categoryId", "certifications", "costPrice", "createdAt", "description", "description_en", "hsCode", "id", "images", "isActive", "name", "name_en", "notes", "packagingInfo", "sku", "specifications", "unit", "updatedAt", "volume", "weight" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
