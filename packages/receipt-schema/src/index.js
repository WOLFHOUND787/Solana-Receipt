"use strict";
/// <reference path="./typings.d.ts" />
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildReceiptPayload = exports.sha256Base58 = exports.canonicalize = exports.ReceiptV1Schema = exports.ReceiptItemSchema = void 0;
const sha256_1 = require("@noble/hashes/sha256");
const utils_1 = require("@noble/hashes/utils");
const bs58_1 = __importDefault(require("bs58"));
const zod_1 = require("zod");
exports.ReceiptItemSchema = zod_1.z.object({
    sku: zod_1.z.string().min(1),
    name: zod_1.z.string().min(1),
    qty: zod_1.z.number().positive().finite(),
    price: zod_1.z.number().nonnegative().finite()
});
exports.ReceiptV1Schema = zod_1.z
    .object({
    version: zod_1.z.literal('1').default('1'),
    txSig: zod_1.z.string().min(1),
    orderId: zod_1.z.string().min(1),
    merchant: zod_1.z.object({
        pubkey: zod_1.z.string().min(1),
        name: zod_1.z.string().min(1).optional()
    }),
    buyer: zod_1.z.object({
        pubkey: zod_1.z.string().min(1)
    }),
    amount: zod_1.z.object({
        value: zod_1.z.number().finite(),
        mint: zod_1.z.string().min(1).optional()
    }),
    timestamp: zod_1.z.number().int().nonnegative(),
    items: zod_1.z.array(exports.ReceiptItemSchema),
    tax: zod_1.z.number().finite().optional(),
    currency: zod_1.z.enum(['SOL', 'SPL']).optional(),
    meta: zod_1.z.record(zod_1.z.any()).optional()
})
    .strict();
const canonicalizeValue = (value) => {
    if (Array.isArray(value)) {
        return value.map((entry) => canonicalizeValue(entry));
    }
    if (value && typeof value === 'object') {
        const entries = Object.entries(value)
            .filter(([, v]) => v !== undefined)
            .sort(([a], [b]) => a.localeCompare(b));
        const canonical = {};
        for (const [key, val] of entries) {
            canonical[key] = canonicalizeValue(val);
        }
        return canonical;
    }
    return value;
};
const canonicalize = (value) => {
    const canonical = canonicalizeValue(value);
    return JSON.stringify(canonical);
};
exports.canonicalize = canonicalize;
const sha256Base58 = (input) => {
    const data = typeof input === 'string' ? (0, utils_1.utf8ToBytes)(input) : input;
    const digest = (0, sha256_1.sha256)(data);
    return bs58_1.default.encode(digest);
};
exports.sha256Base58 = sha256Base58;
const buildReceiptPayload = (input) => {
    const receipt = exports.ReceiptV1Schema.parse({ version: '1', ...input });
    const canonical = (0, exports.canonicalize)(receipt);
    const hash = (0, exports.sha256Base58)(canonical);
    return { receipt, canonical, hash };
};
exports.buildReceiptPayload = buildReceiptPayload;
//# sourceMappingURL=index.js.map