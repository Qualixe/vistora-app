-- CreateTable
CREATE TABLE "VistoraConfig" (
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "VistoraConfig_shop_key" ON "VistoraConfig"("shop");
