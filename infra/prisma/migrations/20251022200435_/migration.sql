-- CreateEnum
CREATE TYPE "ReceiptStatus" AS ENUM ('PENDING', 'VALID', 'INVALID');

-- CreateTable
CREATE TABLE "Merchant" (
    "id" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT 'Unknown Merchant',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Merchant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Receipt" (
    "id" TEXT NOT NULL,
    "txSig" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "merchantPubkey" TEXT NOT NULL,
    "buyerPubkey" TEXT NOT NULL,
    "amount" DECIMAL(18,8) NOT NULL,
    "currencyMint" TEXT,
    "mint" TEXT,
    "memo" TEXT,
    "status" "ReceiptStatus" NOT NULL DEFAULT 'PENDING',
    "hash" TEXT NOT NULL,
    "items" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Receipt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Merchant_pubkey_key" ON "Merchant"("pubkey");

-- CreateIndex
CREATE UNIQUE INDEX "Receipt_txSig_key" ON "Receipt"("txSig");

-- CreateIndex
CREATE UNIQUE INDEX "Receipt_mint_key" ON "Receipt"("mint");

-- AddForeignKey
ALTER TABLE "Receipt" ADD CONSTRAINT "Receipt_merchantPubkey_fkey" FOREIGN KEY ("merchantPubkey") REFERENCES "Merchant"("pubkey") ON DELETE RESTRICT ON UPDATE CASCADE;
