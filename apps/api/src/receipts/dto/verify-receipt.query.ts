import { IsOptional, IsString } from 'class-validator';

export class VerifyReceiptQuery {
  @IsOptional()
  @IsString()
  txSig?: string;

  @IsOptional()
  @IsString()
  receiptMint?: string;
}
