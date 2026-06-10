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
    "accentColor" TEXT NOT NULL DEFAULT '#7c3aed',
    "titleColor" TEXT NOT NULL DEFAULT '#0a0a0a',
    "titleFontSize" INTEGER NOT NULL DEFAULT 24,
    "messageColor" TEXT NOT NULL DEFAULT '#52525b',
    "messageFontSize" INTEGER NOT NULL DEFAULT 14,
    "buttonBgColor" TEXT NOT NULL DEFAULT '#111111',
    "buttonTextColor" TEXT NOT NULL DEFAULT '#ffffff',
    "buttonRadius" INTEGER NOT NULL DEFAULT 10,
    "modalBgColor" TEXT NOT NULL DEFAULT '#ffffff',
    "closeIconColor" TEXT NOT NULL DEFAULT '#71717a',
    "closeIconBg" TEXT NOT NULL DEFAULT '#f4f4f5',
    "closeIcon" TEXT NOT NULL DEFAULT 'times',
    "exitIntent" BOOLEAN NOT NULL DEFAULT false,
    "scrollTrigger" INTEGER NOT NULL DEFAULT 0,
    "customCss" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_VistoraConfig" ("accentColor", "backgroundImage", "buttonBgColor", "buttonRadius", "buttonText", "buttonTextColor", "buttonUrl", "cartMinTotal", "closeIcon", "closeIconBg", "closeIconColor", "createdAt", "deviceRules", "enabled", "frequencyRules", "id", "messageColor", "messageFontSize", "modalBgColor", "modalMessage", "modalTitle", "pageRules", "shop", "titleColor", "titleFontSize", "triggerDelay", "updatedAt") SELECT "accentColor", "backgroundImage", "buttonBgColor", "buttonRadius", "buttonText", "buttonTextColor", "buttonUrl", "cartMinTotal", "closeIcon", "closeIconBg", "closeIconColor", "createdAt", "deviceRules", "enabled", "frequencyRules", "id", "messageColor", "messageFontSize", "modalBgColor", "modalMessage", "modalTitle", "pageRules", "shop", "titleColor", "titleFontSize", "triggerDelay", "updatedAt" FROM "VistoraConfig";
DROP TABLE "VistoraConfig";
ALTER TABLE "new_VistoraConfig" RENAME TO "VistoraConfig";
CREATE UNIQUE INDEX "VistoraConfig_shop_key" ON "VistoraConfig"("shop");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
