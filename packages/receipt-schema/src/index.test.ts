import { describe, expect, it } from 'vitest';
import { buildReceiptPayload } from './index';

describe('receipt-schema', () => {
  const baseInput = {
    txSig: '4f9fD7KGhcqUz8r9i71d5zUi6dR6wrnS8tvt1ui2vJkG',
    orderId: 'order-123',
    merchant: {
      pubkey: 'MerchantPubkey11111111111111111111111111111',
      name: 'Solana Coffee'
    },
    buyer: {
      pubkey: 'BuyerPubkey1111111111111111111111111111111'
    },
    amount: {
      value: 10.5,
      mint: 'So11111111111111111111111111111111111111112'
    },
    timestamp: 1_708_000_000,
    items: [
      { sku: 'espresso', name: 'Espresso Shot', qty: 2, price: 3.5 },
      { sku: 'cookie', name: 'Chocolate Cookie', qty: 1, price: 3.5 }
    ],
    tax: 0.5,
    currency: 'SPL' as const,
    meta: {
      location: 'SoHo',
      barista: 'Alex'
    }
  } satisfies Parameters<typeof buildReceiptPayload>[0];

  it('produces identical hashes for identical input', () => {
    const first = buildReceiptPayload(baseInput);
    const second = buildReceiptPayload(baseInput);

    expect(second.hash).toBe(first.hash);
    expect(second.canonical).toBe(first.canonical);
  });

  it('produces identical hashes regardless of field order', () => {
    const reordered = {
      orderId: baseInput.orderId,
      txSig: baseInput.txSig,
      currency: baseInput.currency,
      amount: baseInput.amount,
      merchant: baseInput.merchant,
      buyer: baseInput.buyer,
      items: baseInput.items,
      timestamp: baseInput.timestamp,
      tax: baseInput.tax,
      meta: {
        barista: 'Alex',
        location: 'SoHo'
      }
    } satisfies Parameters<typeof buildReceiptPayload>[0];

    const first = buildReceiptPayload(baseInput);
    const second = buildReceiptPayload(reordered);

    expect(second.hash).toBe(first.hash);
    expect(second.canonical).toBe(first.canonical);
  });
});
