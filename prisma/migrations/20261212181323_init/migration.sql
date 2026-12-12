-- CreateTable
CREATE TABLE "AdminUser" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'ADMIN',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ProductConfig" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'nuvora-shoe-dryer',
    "name" TEXT NOT NULL DEFAULT 'مجفف الأحذية الكهربائي متعدد الوظائف',
    "sellingPrice" REAL NOT NULL DEFAULT 299,
    "productCost" REAL NOT NULL DEFAULT 125,
    "confirmationFee" REAL NOT NULL DEFAULT 8,
    "packagingFee" REAL NOT NULL DEFAULT 6,
    "deliveryFee" REAL NOT NULL DEFAULT 34,
    "codplusMarketplaceId" TEXT NOT NULL DEFAULT '7d9f601e-795f-48aa-a82b-82b9860f602f',
    "codplusApiProductId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Order" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderRef" TEXT NOT NULL,
    "codplusOrderId" TEXT,
    "customerName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitPrice" REAL NOT NULL,
    "totalAmount" REAL NOT NULL,
    "productCost" REAL NOT NULL,
    "confirmationFee" REAL NOT NULL,
    "packagingFee" REAL NOT NULL,
    "deliveryFee" REAL NOT NULL,
    "notes" TEXT,
    "consentGiven" BOOLEAN NOT NULL DEFAULT false,
    "idempotencyKey" TEXT,
    "internalStatus" TEXT NOT NULL DEFAULT 'PENDING_CODPLUS',
    "codplusStatus" TEXT,
    "codplusSyncedAt" DATETIME,
    "codplusRawResp" TEXT,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    "utmContent" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "OrderStatusHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderId" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "note" TEXT,
    "rawPayload" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "OrderStatusHistory_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "FinancialTransaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderId" TEXT,
    "type" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "isConfirmed" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT NOT NULL,
    "reference" TEXT,
    "occurredAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FinancialTransaction_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AdSpendRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "source" TEXT NOT NULL,
    "campaign" TEXT,
    "amount" REAL NOT NULL,
    "spendDate" DATETIME NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "LandingVisit" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    "utmContent" TEXT,
    "referrer" TEXT,
    "userAgent" TEXT,
    "converted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "CodplusApiLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "endpoint" TEXT NOT NULL,
    "method" TEXT NOT NULL,
    "requestBody" TEXT,
    "responseCode" INTEGER,
    "responseBody" TEXT,
    "success" BOOLEAN NOT NULL DEFAULT false,
    "errorMessage" TEXT,
    "durationMs" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "adminId" TEXT,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT,
    "details" TEXT,
    "ipAddress" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "AdminUser" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SiteSettings" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
    "brandName" TEXT NOT NULL DEFAULT 'NUVORA',
    "heroHeadline" TEXT NOT NULL DEFAULT 'صباطك باقي رطب؟ الحل عندنا!',
    "heroSubheadline" TEXT NOT NULL DEFAULT 'مجفف الأحذية الكهربائي من NUVORA كينشف الصباط بسرعة، بأمان، وبلا ما يخسر الشكل ديالو. مثالي للشتاء والرياضة والاستعمال اليومي.',
    "supportPhone" TEXT NOT NULL DEFAULT '+212 600-000000',
    "supportEmail" TEXT NOT NULL DEFAULT 'support@nuvora.ma',
    "supportWhatsapp" TEXT NOT NULL DEFAULT '+212600000000',
    "faqJson" TEXT NOT NULL DEFAULT '[]',
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Order_orderRef_key" ON "Order"("orderRef");

-- CreateIndex
CREATE UNIQUE INDEX "Order_codplusOrderId_key" ON "Order"("codplusOrderId");

-- CreateIndex
CREATE UNIQUE INDEX "Order_idempotencyKey_key" ON "Order"("idempotencyKey");

-- CreateIndex
CREATE INDEX "Order_internalStatus_idx" ON "Order"("internalStatus");

-- CreateIndex
CREATE INDEX "Order_codplusStatus_idx" ON "Order"("codplusStatus");

-- CreateIndex
CREATE INDEX "Order_createdAt_idx" ON "Order"("createdAt");

-- CreateIndex
CREATE INDEX "Order_phone_idx" ON "Order"("phone");

-- CreateIndex
CREATE INDEX "OrderStatusHistory_orderId_idx" ON "OrderStatusHistory"("orderId");

-- CreateIndex
CREATE INDEX "FinancialTransaction_type_idx" ON "FinancialTransaction"("type");

-- CreateIndex
CREATE INDEX "FinancialTransaction_occurredAt_idx" ON "FinancialTransaction"("occurredAt");

-- CreateIndex
CREATE INDEX "AdSpendRecord_spendDate_idx" ON "AdSpendRecord"("spendDate");

-- CreateIndex
CREATE INDEX "AdSpendRecord_source_idx" ON "AdSpendRecord"("source");

-- CreateIndex
CREATE INDEX "LandingVisit_createdAt_idx" ON "LandingVisit"("createdAt");

-- CreateIndex
CREATE INDEX "LandingVisit_utmSource_idx" ON "LandingVisit"("utmSource");

-- CreateIndex
CREATE INDEX "CodplusApiLog_createdAt_idx" ON "CodplusApiLog"("createdAt");

-- CreateIndex
CREATE INDEX "CodplusApiLog_success_idx" ON "CodplusApiLog"("success");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");
