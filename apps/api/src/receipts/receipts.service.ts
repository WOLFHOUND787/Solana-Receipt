import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, ReceiptStatus } from '@prisma/client';
import { buildReceiptPayload } from '@solana-receipt/receipt-schema';
import { PrismaService } from '../prisma/prisma.service';
import { MintReceiptDto } from './dto/mint-receipt.dto';
import { MerchantReceiptsQuery } from './dto/merchant-receipts.query';
import { VerifyReceiptQuery } from './dto/verify-receipt.query';

@Injectable()
export class ReceiptsService {
  constructor(private readonly prisma: PrismaService, private readonly config: ConfigService) {}

  private getViewerUrl(txSig: string): string {
    const base = this.config.get<string>('APP_BASE_URL') ?? 'http://localhost:3001';
    const url = new URL(base);
    url.pathname = '/verify';
    url.searchParams.set('tx_sig', txSig);
    return url.toString();
  }

  async mintReceipt(dto: MintReceiptDto) {
    const merchantName = dto.merchantPubkey;
    const items = dto.items.map((item) => ({
      sku: item.sku ?? item.name,
      name: item.name,
      qty: item.quantity,
      price: item.unitPrice
    }));

    const currency: 'SOL' | 'SPL' = dto.currencyMint ? 'SPL' : 'SOL';

    const payloadInput = {
      txSig: dto.txSig,
      orderId: dto.orderId,
      merchant: {
        pubkey: dto.merchantPubkey,
        name: merchantName
      },
      buyer: {
        pubkey: dto.buyerPubkey
      },
      amount: {
        value: dto.amount,
        mint: dto.currencyMint
      },
      timestamp: Math.floor(Date.now() / 1000),
      items,
      currency,
      ...(dto.memo
        ? {
            meta: {
              memo: dto.memo
            }
          }
        : {})
    };

    const { receipt, hash } = buildReceiptPayload(payloadInput);

    await this.prisma.merchant.upsert({
      where: { pubkey: dto.merchantPubkey },
      update: {},
      create: {
        pubkey: dto.merchantPubkey,
        name: merchantName
      }
    });

    const record = await this.prisma.receipt.upsert({
      where: { txSig: dto.txSig },
      update: {
        orderId: dto.orderId,
        merchantPubkey: dto.merchantPubkey,
        buyerPubkey: dto.buyerPubkey,
        amount: new Prisma.Decimal(dto.amount),
        currencyMint: dto.currencyMint,
        memo: dto.memo,
        status: ReceiptStatus.PENDING,
        hash,
        items: receipt.items as Prisma.InputJsonValue
      },
      create: {
        txSig: dto.txSig,
        orderId: dto.orderId,
        merchantPubkey: dto.merchantPubkey,
        buyerPubkey: dto.buyerPubkey,
        amount: new Prisma.Decimal(dto.amount),
        currencyMint: dto.currencyMint,
        memo: dto.memo,
        status: ReceiptStatus.PENDING,
        hash,
        items: receipt.items as Prisma.InputJsonValue
      }
    });

    return {
      receiptMint: record.mint ?? 'pending',
      viewerUrl: this.getViewerUrl(record.txSig),
      status: record.status.toLowerCase(),
      hash
    };
  }

  async verifyReceipt(query: VerifyReceiptQuery) {
    const receipt = await this.prisma.receipt.findFirst({
      where: {
        OR: [
          query.txSig ? { txSig: query.txSig } : undefined,
          query.receiptMint ? { mint: query.receiptMint } : undefined
        ].filter(Boolean) as Prisma.ReceiptWhereInput[]
      }
    });

    if (!receipt) {
      return {
        status: 'pending' as const,
        proofs: {
          hashMatch: false,
          merchantSignatureValid: false
        }
      };
    }

    return {
      status: receipt.status.toLowerCase(),
      receipt,
      proofs: {
        hashMatch: Boolean(receipt.hash),
        merchantSignatureValid: receipt.status === ReceiptStatus.VALID
      }
    };
  }

  async listMerchantReceipts(query: MerchantReceiptsQuery) {
    const limit = query.limit ?? 20;
    const receipts = await this.prisma.receipt.findMany({
      where: { merchantPubkey: query.merchantPubkey },
      take: limit,
      orderBy: { createdAt: 'desc' },
      skip: query.cursor ? 1 : 0,
      cursor: query.cursor ? { id: query.cursor } : undefined
    });

    const nextCursor = receipts.length === limit ? receipts[receipts.length - 1]?.id : null;

    return {
      data: receipts,
      nextCursor
    };
  }
}
