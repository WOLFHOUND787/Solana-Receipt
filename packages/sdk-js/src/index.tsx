'use client';

import { encodeURL, TransferRequestURLFields } from '@solana/pay';
import BigNumber from 'bignumber.js';
import { PublicKey } from '@solana/web3.js';
import type { FC, ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';

export interface ReceiptItemInput {
  sku?: string;
  name: string;
  quantity: number;
  unitPrice: number;
  currency: string;
  description?: string;
}

export interface MintReceiptRequest {
  txSig: string;
  orderId: string;
  items: ReceiptItemInput[];
  amount: number;
  merchantPubkey: string;
  buyerPubkey: string;
  memo?: string;
  currencyMint?: string;
}

export interface MintReceiptResponse {
  receiptMint: string;
  viewerUrl: string;
}

export interface ReceiptMintHandlerConfig extends Omit<MintReceiptRequest, 'txSig'> {
  apiBaseUrl: string;
}

export const createPaymentUrl = (fields: TransferRequestURLFields): string =>
  encodeURL(fields).toString();

export const createMintHandler = ({
  apiBaseUrl,
  ...payload
}: ReceiptMintHandlerConfig) => async (
  txSig: string
): Promise<MintReceiptResponse> => {
  const response = await fetch(`${apiBaseUrl.replace(/\/$/, '')}/v1/receipts/mint`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ ...payload, txSig })
  });

  if (!response.ok) {
    throw new Error(`Minting failed with status ${response.status}`);
  }

  return (await response.json()) as MintReceiptResponse;
};

export interface ReceiptPayButtonReadyPayload {
  paymentUrl: string;
  mintReceipt: (txSig: string) => Promise<MintReceiptResponse>;
}

export interface ReceiptPayButtonProps {
  className?: string;
  children?: ReactNode;
  disabled?: boolean;
  label?: string;
  recipient: PublicKey;
  reference: PublicKey;
  amount: number;
  splToken?: PublicKey;
  apiBaseUrl: string;
  orderId: string;
  items: ReceiptItemInput[];
  merchantPubkey: string;
  buyerPubkey: string;
  memo?: string;
  onReady?: (payload: ReceiptPayButtonReadyPayload) => void;
  onMinted?: (response: MintReceiptResponse) => void;
  onError?: (error: unknown) => void;
}

export const ReceiptPayButton: FC<ReceiptPayButtonProps> = ({
  className,
  children,
  disabled,
  label = 'Pay with Solana',
  recipient,
  reference,
  amount,
  splToken,
  apiBaseUrl,
  orderId,
  items,
  merchantPubkey,
  buyerPubkey,
  memo,
  onReady,
  onMinted,
  onError
}) => {
  const [status, setStatus] = useState<'idle' | 'redirecting' | 'minting' | 'success'>('idle');

  const paymentUrl = useMemo(() => {
    const amountField = amount > 0 ? new BigNumber(amount) : undefined;
    return createPaymentUrl({
      recipient,
      reference,
      amount: amountField,
      splToken,
      memo
    });
  }, [recipient, reference, amount, splToken, memo]);

  const baseMint = useMemo(
    () =>
      createMintHandler({
        apiBaseUrl,
        orderId,
        items,
        amount,
        currencyMint: splToken?.toBase58(),
        merchantPubkey,
        buyerPubkey,
        memo
      }),
    [apiBaseUrl, amount, buyerPubkey, items, memo, merchantPubkey, orderId, splToken]
  );

  const handleClick = useCallback(() => {
    try {
      setStatus('redirecting');
      if (typeof window === 'undefined') {
        throw new Error('ReceiptPayButton can only be used in a browser environment');
      }
      window.location.href = paymentUrl;
    } catch (error) {
      setStatus('idle');
      onError?.(error);
    }
  }, [onError, paymentUrl]);

  const handleMint = useCallback(
    async (txSig: string) => {
      try {
        setStatus('minting');
        const response = await baseMint(txSig);
        setStatus('success');
        onMinted?.(response);
        return response;
      } catch (error) {
        setStatus('idle');
        onError?.(error);
        throw error;
      }
    },
    [baseMint, onError, onMinted]
  );

  useEffect(() => {
    onReady?.({ paymentUrl, mintReceipt: handleMint });
  }, [handleMint, onReady, paymentUrl]);

  return (
    <button
      className={className}
      disabled={disabled || status === 'redirecting' || amount <= 0}
      onClick={handleClick}
    >
      {children ?? label}
    </button>
  );
};
