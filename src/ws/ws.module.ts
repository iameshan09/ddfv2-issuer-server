import { Global, Module } from '@nestjs/common';
import { WsService } from './ws.service';
import { WsGateway } from './ws.gateway';

@Global()
@Module({
  providers: [WsGateway, WsService],
  exports: [WsGateway],
})
export class WsModule {}
