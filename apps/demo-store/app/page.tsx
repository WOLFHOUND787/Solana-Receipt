'use client';

import { ReceiptPayButton, ReceiptPayButtonReadyPayload } from '@solana-receipt/sdk-js';
import { Keypair, PublicKey } from '@solana/web3.js';
import { useCallback, useMemo, useState } from 'react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
}

const PRODUCTS: Product[] = [
  {
    id: 'espresso-flight',
    name: 'Single Origin Espresso Flight',
    description: 'Three curated shots sourced from rainforest-friendly farms.',
    price: 4.5,
    currency: 'USDC'
  },
  {
    id: 'cold-brew-growler',
    name: 'Nitro Cold Brew Growler',
    description: '64oz growler brewed with triple-filtered mountain water.',
    price: 12,
    currency: 'USDC'
  },
  {
    id: 'ceramic-mug',
    name: 'Limited Edition Ceramic Mug',
    description: 'Wheel-thrown mug with heat-reactive Solana gradients.',
    price: 18,
    currency: 'USDC'
  }
];

interface CartEntry {
  product: Product;
  quantity: number;
}

const DEFAULT_MERCHANT =
  process.env.NEXT_PUBLIC_MERCHANT_PUBKEY ?? 'BgZnzL4PvKgJo6vvArkH5vWckHQwZExkniS3pSkeCZMt';
const DEFAULT_BUYER =
  process.env.NEXT_PUBLIC_BUYER_PUBKEY ?? '6wxtk5R5xGX2YxYg5CHF7GTN7GaxzwoMPmxjSPdZRhqV';
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3000';

const toPublicKey = (value: string, fallback: string): PublicKey => {
  try {
    return new PublicKey(value);
  } catch (error) {
    console.warn('Invalid public key provided, falling back to default', error);
    return new PublicKey(fallback);
  }
};

export default function DemoStorePage() {
  const [cart, setCart] = useState<Record<string, CartEntry>>({});
  const [buyerPubkey, setBuyerPubkey] = useState(DEFAULT_BUYER);
  const [signatureInput, setSignatureInput] = useState('');
  const [receiptLink, setReceiptLink] = useState<string | null>(null);
  const [readyPayload, setReadyPayload] = useState<ReceiptPayButtonReadyPayload | null>(null);
  const [message, setMessage] = useState<string>('');

  const reference = useMemo(() => Keypair.generate().publicKey, []);
  const merchantKey = useMemo(() => toPublicKey(DEFAULT_MERCHANT, DEFAULT_MERCHANT), []);
  const buyerKey = useMemo(() => toPublicKey(buyerPubkey, DEFAULT_BUYER), [buyerPubkey]);

  const orderId = useMemo(() => `order-${Date.now()}`, []);

  const cartItems = useMemo(() => Object.values(cart), [cart]);
  const amount = useMemo(
    () => cartItems.reduce((total, entry) => total + entry.product.price * entry.quantity, 0),
    [cartItems]
  );

  const receiptItems = useMemo(
    () =>
      cartItems.map(({ product, quantity }) => ({
        name: product.name,
        sku: product.id,
        quantity,
        unitPrice: product.price,
        currency: product.currency,
        description: product.description
      })),
    [cartItems]
  );

  const addToCart = useCallback((product: Product) => {
    setCart((prev) => {
      const existing = prev[product.id];
      const nextQuantity = existing ? existing.quantity + 1 : 1;
      return {
        ...prev,
        [product.id]: { product, quantity: nextQuantity }
      };
    });
  }, []);

  const clearCart = useCallback(() => setCart({}), []);

  const handleReady = useCallback(
    (payload: ReceiptPayButtonReadyPayload) => {
      setReadyPayload(payload);
      if (cartItems.length > 0) {
        setMessage(
          'Payment URL generated. Complete the transfer in your wallet and paste the signature below.'
        );
      }
    },
    [cartItems.length]
  );

  const handleMint = useCallback(async () => {
    if (!readyPayload) {
      setMessage('Initialize payment first.');
      return;
    }

    const txSig = signatureInput.trim() || `demo-${Date.now()}`;
    try {
      const result = await readyPayload.mintReceipt(txSig);
      setReceiptLink(result.viewerUrl);
      setMessage('Receipt minted!');
      clearCart();
      setReadyPayload(null);
      setSignatureInput('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Mint failed');
    }
  }, [clearCart, readyPayload, signatureInput]);

  return (
    <main>
      <h1>Solana Receipt Demo Store</h1>
      <p>Pick a few items and pay with Solana Pay to mint a collectible receipt NFT.</p>

      <section className="grid">
        {PRODUCTS.map((product) => (
          <article key={product.id} className="card">
            <div>
              <h2>{product.name}</h2>
              <p>{product.description}</p>
            </div>
            <div>
              <p>
                <strong>{product.price.toFixed(2)}</strong> {product.currency}
              </p>
              <button className="button" onClick={() => addToCart(product)}>
                Add to Cart
              </button>
            </div>
          </article>
        ))}
      </section>

      <section className="cart">
        <h2>Cart</h2>
        {cartItems.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          <ul>
            {cartItems.map(({ product, quantity }) => (
              <li key={product.id}>
                {quantity} × {product.name} ({product.price.toFixed(2)} {product.currency} each)
              </li>
            ))}
          </ul>
        )}

        <p>
          <strong>Total:</strong> {amount.toFixed(2)} USDC
        </p>

        <label>
          Buyer wallet
          <input
            value={buyerPubkey}
            onChange={(event) => setBuyerPubkey(event.target.value)}
            style={{ width: '100%', padding: '0.5rem', marginTop: '0.5rem' }}
          />
        </label>

        <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <ReceiptPayButton
            className="button"
            recipient={merchantKey}
            reference={reference}
            amount={amount}
            apiBaseUrl={API_BASE_URL}
            orderId={orderId}
            items={receiptItems}
            merchantPubkey={merchantKey.toBase58()}
            buyerPubkey={buyerKey.toBase58()}
            memo={`Demo store order ${orderId}`}
            disabled={cartItems.length === 0 || amount === 0}
            onReady={handleReady}
          />

          <button className="button" onClick={handleMint} disabled={!readyPayload}>
            Mint Receipt (paste signature first)
          </button>
        </div>

        <label style={{ display: 'block', marginTop: '1rem' }}>
          Transaction signature
          <input
            value={signatureInput}
            onChange={(event) => setSignatureInput(event.target.value)}
            placeholder="Paste signature from wallet"
            style={{ width: '100%', padding: '0.5rem', marginTop: '0.5rem' }}
          />
        </label>

        {message ? <p>{message}</p> : null}
        {receiptLink ? (
          <p>
            View your receipt:{' '}
            <a href={receiptLink} target="_blank" rel="noreferrer">
              Verify UI
            </a>
          </p>
        ) : null}
      </section>
    </main>
  );
}
