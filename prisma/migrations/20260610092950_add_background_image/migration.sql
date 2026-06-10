-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_VistoraConfig" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "modalTitle" TEXT NOT NULL DEFAULT 'Welcome!',
    "modalMessage" TEXT NOT NULL DEFAULT 'Don''t miss out on our special offer!',
    "buttonText" TEXT NOT NULL DEFAULT 'Get Offer',
    "buttonUrl" TEXT NOT NULL DEFAULT '',
    "triggerDelay" INTEGER NOT NULL DEFAULT 3,
    "pageRules" TEXT NOT NULL DEFAULT 'all',
    "deviceRules" TEXT NOT NULL DEFAULT 'all',
    "frequencyRules" TEXT NOT NULL DEFAULT 'session',
    "cartMinTotal" REAL,
    "backgroundImage" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_VistoraConfig" ("buttonText", "buttonUrl", "cartMinTotal", "createdAt", "deviceRules", "enabled", "frequencyRules", "id", "modalMessage", "modalTitle", "pageRules", "shop", "triggerDelay", "updatedAt") SELECT "buttonText", "buttonUrl", "cartMinTotal", "createdAt", "deviceRules", "enabled", "frequencyRules", "id", "modalMessage", "modalTitle", "pageRules", "shop", "triggerDelay", "updatedAt" FROM "VistoraConfig";
DROP TABLE "VistoraConfig";
ALTER TABLE "new_VistoraConfig" RENAME TO "VistoraConfig";
CREATE UNIQUE INDEX "VistoraConfig_shop_key" ON "VistoraConfig"("shop");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
