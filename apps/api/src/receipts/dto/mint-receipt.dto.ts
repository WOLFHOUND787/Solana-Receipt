import { Type } from 'class-transformer';
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested
} from 'class-validator';
import { ReceiptItemDto } from './receipt-item.dto';

export class MintReceiptDto {
  @IsString()
  txSig!: string;

  @IsString()
  orderId!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReceiptItemDto)
  items!: ReceiptItemDto[];

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 4 })
  amount!: number;

  @IsOptional()
  @IsString()
  currencyMint?: string;

  @IsString()
  merchantPubkey!: string;

  @IsString()
  buyerPubkey!: string;

  @IsOptional()
  @IsString()
  memo?: string;
}
