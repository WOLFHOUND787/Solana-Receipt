import { Receipt } from '@solana-receipt/receipt-schema';
import Link from 'next/link';

interface VerificationResponse {
  status: 'valid' | 'invalid' | 'pending';
  receipt?: {
    txSig: string;
    orderId: string;
    merchantPubkey: string;
    buyerPubkey: string;
    amount: string;
    currencyMint?: string | null;
    items: Receipt['items'];
    memo?: string | null;
    mint?: string | null;
  };
  proofs?: {
    hashMatch: boolean;
    merchantSignatureValid: boolean;
  };
}

interface VerifyPageProps {
  searchParams: {
    tx_sig?: string;
    receipt_mint?: string;
  };
}

const formatCurrency = (amount: string, currencyMint?: string | null) => {
  const parsed = Number.parseFloat(amount);
  const formatted = Number.isFinite(parsed) ? parsed.toFixed(2) : amount;
  return currencyMint ? `${formatted} (${currencyMint})` : formatted;
};

async function fetchVerification(query: VerifyPageProps['searchParams']): Promise<VerificationResponse | null> {
  const params = new URLSearchParams();
  if (query.tx_sig) params.set('txSig', query.tx_sig);
  if (query.receipt_mint) params.set('receiptMint', query.receipt_mint);
  if ([...params.keys()].length === 0) {
    return null;
  }

  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3000';
  const response = await fetch(`${baseUrl.replace(/\/$/, '')}/v1/receipts/verify?${params.toString()}`, {
    next: { revalidate: 10 }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch verification (${response.status})`);
  }

  const data = (await response.json()) as VerificationResponse;
  return data;
}

export default async function VerifyPage({ searchParams }: VerifyPageProps) {
  const verification = await fetchVerification(searchParams);

  if (!verification) {
    return (
      <main>
        <div className="card">
          <h1>Verify Receipt</h1>
          <p>Pass a transaction signature via <code>?tx_sig=&lt;signature&gt;</code> to begin.</p>
        </div>
      </main>
    );
  }

  const status = verification.status;
  const badgeClass = `badge ${status}`;

  return (
    <main>
      <div className="card">
        <h1>Receipt Verification</h1>
        <span className={badgeClass}>{status.toUpperCase()}</span>

        {verification.receipt ? (
          <section>
            <h2>Transaction</h2>
            <p>
              <strong>Transaction Signature:</strong>{' '}
              <a
                href={`https://explorer.solana.com/tx/${verification.receipt.txSig}?cluster=devnet`}
                target="_blank"
                rel="noreferrer"
              >
                {verification.receipt.txSig}
              </a>
            </p>
            {verification.receipt.mint ? (
              <p>
                <strong>Receipt Mint:</strong>{' '}
                <a
                  href={`https://explorer.solana.com/address/${verification.receipt.mint}?cluster=devnet`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {verification.receipt.mint}
                </a>
              </p>
            ) : null}
            <p>
              <strong>Order ID:</strong> {verification.receipt.orderId}
            </p>
            <p>
              <strong>Merchant:</strong> {verification.receipt.merchantPubkey}
            </p>
            <p>
              <strong>Buyer:</strong> {verification.receipt.buyerPubkey}
            </p>
            <p>
              <strong>Amount:</strong>{' '}
              {formatCurrency(verification.receipt.amount, verification.receipt.currencyMint)}
            </p>

            <h3>Items</h3>
            <ul className="list">
              {verification.receipt.items.map((item, index) => (
                <li key={`${item.name}-${index}`}>
                  {item.quantity} × {item.name} @ {item.unitPrice} {item.currency}
                </li>
              ))}
            </ul>

            {verification.receipt.memo ? (
              <p>
                <strong>Memo:</strong> {verification.receipt.memo}
              </p>
            ) : null}
          </section>
        ) : (
          <p>No receipt data yet. Check back soon.</p>
        )}

        <section>
          <h2>Proofs</h2>
          <ul className="list">
            <li>
              Hash match: {verification.proofs?.hashMatch ? 'Yes' : 'No'}
            </li>
            <li>
              Merchant signature valid: {verification.proofs?.merchantSignatureValid ? 'Yes' : 'No'}
            </li>
          </ul>
        </section>

        <p>
          <Link href="/">Back home</Link>
        </p>
      </div>
    </main>
  );
}
