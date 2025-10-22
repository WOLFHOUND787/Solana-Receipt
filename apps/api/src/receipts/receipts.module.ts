import { Module } from '@nestjs/common';
import { ReceiptsController } from './receipts.controller';
import { ReceiptsService } from './receipts.service';

@Module({
  providers: [ReceiptsService],
  controllers: [ReceiptsController],
  exports: [ReceiptsService]
})
export class ReceiptsModule {}
