import { z } from 'zod';
export declare const ReceiptItemSchema: z.ZodObject<{
    sku: z.ZodString;
    name: z.ZodString;
    qty: z.ZodNumber;
    price: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    name: string;
    sku: string;
    qty: number;
    price: number;
}, {
    name: string;
    sku: string;
    qty: number;
    price: number;
}>;
export declare const ReceiptV1Schema: z.ZodObject<{
    version: z.ZodDefault<z.ZodLiteral<"1">>;
    txSig: z.ZodString;
    orderId: z.ZodString;
    merchant: z.ZodObject<{
        pubkey: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        pubkey: string;
        name?: string | undefined;
    }, {
        pubkey: string;
        name?: string | undefined;
    }>;
    buyer: z.ZodObject<{
        pubkey: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        pubkey: string;
    }, {
        pubkey: string;
    }>;
    amount: z.ZodObject<{
        value: z.ZodNumber;
        mint: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        value: number;
        mint?: string | undefined;
    }, {
        value: number;
        mint?: string | undefined;
    }>;
    timestamp: z.ZodNumber;
    items: z.ZodArray<z.ZodObject<{
        sku: z.ZodString;
        name: z.ZodString;
        qty: z.ZodNumber;
        price: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        name: string;
        sku: string;
        qty: number;
        price: number;
    }, {
        name: string;
        sku: string;
        qty: number;
        price: number;
    }>, "many">;
    tax: z.ZodOptional<z.ZodNumber>;
    currency: z.ZodOptional<z.ZodEnum<["SOL", "SPL"]>>;
    meta: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strict", z.ZodTypeAny, {
    txSig: string;
    orderId: string;
    items: {
        name: string;
        sku: string;
        qty: number;
        price: number;
    }[];
    amount: {
        value: number;
        mint?: string | undefined;
    };
    version: "1";
    merchant: {
        pubkey: string;
        name?: string | undefined;
    };
    buyer: {
        pubkey: string;
    };
    timestamp: number;
    currency?: "SOL" | "SPL" | undefined;
    tax?: number | undefined;
    meta?: Record<string, any> | undefined;
}, {
    txSig: string;
    orderId: string;
    items: {
        name: string;
        sku: string;
        qty: number;
        price: number;
    }[];
    amount: {
        value: number;
        mint?: string | undefined;
    };
    merchant: {
        pubkey: string;
        name?: string | undefined;
    };
    buyer: {
        pubkey: string;
    };
    timestamp: number;
    currency?: "SOL" | "SPL" | undefined;
    version?: "1" | undefined;
    tax?: number | undefined;
    meta?: Record<string, any> | undefined;
}>;
export type ReceiptV1 = z.infer<typeof ReceiptV1Schema>;
export type ReceiptV1Input = z.input<typeof ReceiptV1Schema>;
export type ReceiptItem = z.infer<typeof ReceiptItemSchema>;
export declare const canonicalize: (value: unknown) => string;
export declare const sha256Base58: (input: string | Uint8Array) => string;
export interface ReceiptPayload {
    receipt: ReceiptV1;
    canonical: string;
    hash: string;
}
export declare const buildReceiptPayload: (input: ReceiptV1Input) => ReceiptPayload;
