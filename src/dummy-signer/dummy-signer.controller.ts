import { Controller, Get } from '@nestjs/common';
import { DummySignerService } from './dummy-signer.service';

@Controller('dummy-signer')
export class DummySignerController {
    constructor(private readonly service: DummySignerService) { }

    @Get()
    async get() {
        return await this.service.get();
    }
}
