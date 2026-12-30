-- AlterTable
ALTER TABLE "Bank" ADD COLUMN     "ownerId" TEXT;

-- AlterTable
ALTER TABLE "Deposit" ADD COLUMN     "bankId" TEXT,
ADD COLUMN     "bankName" TEXT;

-- CreateIndex
CREATE INDEX "Bank_ownerId_idx" ON "Bank"("ownerId");

-- CreateIndex
CREATE INDEX "Deposit_bankId_date_idx" ON "Deposit"("bankId", "date");

-- CreateIndex
CREATE INDEX "PickupRequest_bankId_createdAt_idx" ON "PickupRequest"("bankId", "createdAt");

-- AddForeignKey
ALTER TABLE "Bank" ADD CONSTRAINT "Bank_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Deposit" ADD CONSTRAINT "Deposit_bankId_fkey" FOREIGN KEY ("bankId") REFERENCES "Bank"("id") ON DELETE SET NULL ON UPDATE CASCADE;
