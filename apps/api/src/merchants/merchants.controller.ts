import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { MerchantReceiptsQuery } from '../receipts/dto/merchant-receipts.query';
import { ReceiptsService } from '../receipts/receipts.service';

@Controller('v1/merchant')
export class MerchantsController {
  constructor(private readonly receiptsService: ReceiptsService) {}

  @Get('receipts')
  async listReceipts(@Query() query: MerchantReceiptsQuery) {
    if (!query.merchantPubkey) {
      throw new BadRequestException('merchantPubkey is required');
    }
    return this.receiptsService.listMerchantReceipts(query);
  }
}
