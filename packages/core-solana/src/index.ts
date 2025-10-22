import { Metaplex, keypairIdentity, bundlrStorage, Nft } from '@metaplex-foundation/js';
import { Connection, PublicKey, Signer, clusterApiUrl } from '@solana/web3.js';
import type { ReceiptV1 } from '@solana-receipt/receipt-schema';

export type Cluster = 'devnet' | 'testnet' | 'mainnet-beta' | string;

export interface MetaplexConfig {
  cluster?: Cluster;
  rpcUrl?: string;
  storageAddress?: string;
  identity: Signer;
}

export interface ReceiptNftMetadata {
  name: string;
  symbol?: string;
  description?: string;
  image?: string;
  externalUrl?: string;
  attributes?: Array<{ trait_type: string; value: string | number }>;
}

export interface MintReceiptParams {
  connection: Connection;
  authority: Signer;
  receipt: ReceiptV1;
  seller: PublicKey;
  buyer: PublicKey;
  metadata?: ReceiptNftMetadata;
  collection?: PublicKey;
}

export interface MintReceiptResult {
  mintAddress: PublicKey;
  transactionSignature: string;
  nft: Nft;
}

export const createConnection = (cluster: Cluster = 'devnet', rpcUrl?: string): Connection => {
  const endpoint = rpcUrl ?? clusterApiUrl(cluster as Parameters<typeof clusterApiUrl>[0]);
  return new Connection(endpoint, 'confirmed');
};

export const createMetaplexClient = ({
  cluster = 'devnet',
  rpcUrl,
  storageAddress,
  identity
}: MetaplexConfig): Metaplex => {
  const connection = createConnection(cluster, rpcUrl);
  return Metaplex.make(connection)
    .use(keypairIdentity(identity))
    .use(
      bundlrStorage({
        address: storageAddress,
        providerUrl: rpcUrl ?? clusterApiUrl(cluster as Parameters<typeof clusterApiUrl>[0]),
        timeout: 60000
      })
    );
};

export const buildReceiptMetadata = (
  receipt: ReceiptV1,
  overrides?: ReceiptNftMetadata
): Required<ReceiptNftMetadata> => {
  const description =
    overrides?.description ??
    `Receipt for order ${receipt.orderId} totaling ${receipt.amount.value}.
Merchant: ${receipt.merchant.pubkey}
Buyer: ${receipt.buyer.pubkey}`;

  return {
    name: overrides?.name ?? `Receipt ${receipt.orderId}`,
    symbol: overrides?.symbol ?? 'RCPT',
    description,
    image: overrides?.image ?? '',
    externalUrl: overrides?.externalUrl ?? '',
    attributes: overrides?.attributes ?? [
      { trait_type: 'merchant', value: receipt.merchant.pubkey },
      { trait_type: 'buyer', value: receipt.buyer.pubkey },
      { trait_type: 'transaction', value: receipt.txSig }
    ]
  };
};

export const mintReceiptNft = async ({
  connection,
  authority,
  receipt,
  seller,
  buyer,
  metadata,
  collection
}: MintReceiptParams): Promise<MintReceiptResult> => {
  const metaplex = Metaplex.make(connection).use(keypairIdentity(authority));

  const { name, symbol, description, image, externalUrl, attributes } = buildReceiptMetadata(
    receipt,
    metadata
  );

  const { nft, mintAddress, response } = await metaplex.nfts().create(
    {
      name,
      symbol,
      sellerFeeBasisPoints: 0,
      uri: externalUrl ?? '',
      isMutable: true,
      collection,
      creators: [
        {
          address: seller,
          share: 50
        },
        {
          address: buyer,
          share: 50
        }
      ],
      json: {
        name,
        symbol,
        description,
        image,
        attributes
      }
    },
    { commitment: 'confirmed' }
  );

  return {
    mintAddress,
    transactionSignature: response.signature,
    nft
  };
};
