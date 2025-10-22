import { BadRequestException, Body, Controller, Get, Post, Query } from '@nestjs/common';
import { MintReceiptDto } from './dto/mint-receipt.dto';
import { VerifyReceiptQuery } from './dto/verify-receipt.query';
import { ReceiptsService } from './receipts.service';

@Controller()
export class ReceiptsController {
  constructor(private readonly receiptsService: ReceiptsService) {}

  @Post('v1/receipts/mint')
  async mintReceipt(@Body() dto: MintReceiptDto) {
    return this.receiptsService.mintReceipt(dto);
  }

  @Get('v1/receipts/verify')
  async verifyReceipt(@Query() query: VerifyReceiptQuery) {
    if (!query.txSig && !query.receiptMint) {
      throw new BadRequestException('txSig or receiptMint is required');
    }
    return this.receiptsService.verifyReceipt(query);
  }
}
