import { Module } from '@nestjs/common';
import { ReceiptsModule } from '../receipts/receipts.module';
import { MerchantsController } from './merchants.controller';

@Module({
  imports: [ReceiptsModule],
  controllers: [MerchantsController]
})
export class MerchantsModule {}
