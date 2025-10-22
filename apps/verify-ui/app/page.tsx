export default function HomePage() {
  return (
    <main>
      <div className="card">
        <h1>Solana Receipt Verification</h1>
        <p>Paste a Solana transaction signature or receipt mint to verify authenticity.</p>
        <p>
          Try{' '}
          <a href="/verify?tx_sig=demo-transaction" rel="noreferrer">
            the demo verification page
          </a>
          .
        </p>
      </div>
    </main>
  );
}
