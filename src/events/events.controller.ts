import { Controller, Get, Param, Post } from '@nestjs/common';
import { PublisherService } from 'src/common/services/publisher.service';

@Controller('events')
export class EventsController {
    constructor(
        private readonly publisherService: PublisherService,
    ) { }

    @Get()
    testingConnection() {
        this.publisherService.publishEvent('test_event', { message: 'Hello from Events Service!' });
        return { status: 'Event sent' };
    }

    @Get(':user')
    async getUserEvents(@Param('user') userId: string) {
        const user = await this.publisherService.callRpc('get_user', { userId });
        return user;
    }
}
