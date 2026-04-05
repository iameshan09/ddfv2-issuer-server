import { Module } from '@nestjs/common';
import { DummySignerService } from './dummy-signer.service';
import { DummySignerController } from './dummy-signer.controller';

@Module({
  providers: [DummySignerService],
  controllers: [DummySignerController]
})
export class DummySignerModule {}
