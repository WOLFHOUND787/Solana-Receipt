/// <reference path="./typings.d.ts" />

import { sha256 } from '@noble/hashes/sha256';
import { utf8ToBytes } from '@noble/hashes/utils';
import bs58 from 'bs58';
import { z } from 'zod';

export const ReceiptItemSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  qty: z.number().positive().finite(),
  price: z.number().nonnegative().finite()
});

export const ReceiptV1Schema = z
  .object({
    version: z.literal('1').default('1'),
    txSig: z.string().min(1),
    orderId: z.string().min(1),
    merchant: z.object({
      pubkey: z.string().min(1),
      name: z.string().min(1).optional()
    }),
    buyer: z.object({
      pubkey: z.string().min(1)
    }),
    amount: z.object({
      value: z.number().finite(),
      mint: z.string().min(1).optional()
    }),
    timestamp: z.number().int().nonnegative(),
    items: z.array(ReceiptItemSchema),
    tax: z.number().finite().optional(),
    currency: z.enum(['SOL', 'SPL']).optional(),
    meta: z.record(z.any()).optional()
  })
  .strict();

export type ReceiptV1 = z.infer<typeof ReceiptV1Schema>;
export type ReceiptV1Input = z.input<typeof ReceiptV1Schema>;
export type ReceiptItem = z.infer<typeof ReceiptItemSchema>;

const canonicalizeValue = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map((entry) => canonicalizeValue(entry));
  }

  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => a.localeCompare(b));

    const canonical: Record<string, unknown> = {};
    for (const [key, val] of entries) {
      canonical[key] = canonicalizeValue(val);
    }
    return canonical;
  }

  return value;
};

export const canonicalize = (value: unknown): string => {
  const canonical = canonicalizeValue(value);
  return JSON.stringify(canonical);
};

export const sha256Base58 = (input: string | Uint8Array): string => {
  const data = typeof input === 'string' ? utf8ToBytes(input) : input;
  const digest = sha256(data);
  return bs58.encode(digest);
};

export interface ReceiptPayload {
  receipt: ReceiptV1;
  canonical: string;
  hash: string;
}

export const buildReceiptPayload = (input: ReceiptV1Input): ReceiptPayload => {
  const receipt = ReceiptV1Schema.parse({ version: '1', ...input });
  const canonical = canonicalize(receipt);
  const hash = sha256Base58(canonical);

  return { receipt, canonical, hash };
};
