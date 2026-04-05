import { Inject, Injectable, OnModuleInit } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { WinstonLoggerService } from "./winston-logger.service";
import { lastValueFrom, timeout, catchError } from 'rxjs';
import { SERVICE } from "../constants/services";

@Injectable()
export class PublisherService implements OnModuleInit {
    constructor(
        @Inject(SERVICE.PLATFROM) private readonly client: ClientProxy,

        private readonly logger: WinstonLoggerService,
    ) { }

    async onModuleInit() {
        this.logger.setContext(PublisherService.name);
        try {
            await this.client.connect();
            this.logger.log('✅ Redis Publisher connected');
        } catch (error) {
            this.logger.error('❌ Redis Publisher connection error', error);
        }
    }

    /**
 * Fire-and-forget event publishing
 * @param pattern Event name
 * @param data Event payload
 */
    publishEvent<T = any>(pattern: string, data: T) {
        try {
            this.client.emit(pattern, data);
            this.logger.log(`📤 Event published: "${pattern}"`, JSON.stringify(data));
        } catch (error) {
            this.logger.error(`❌ Failed to publish event: "${pattern}"`, error);
        }
    }

    /**
     * Request-response (RPC) call
     * @param pattern RPC event name
     * @param data Payload
     * @returns Response from subscriber
     */
    async callRpc<T = any, P = any>(pattern: string, data: P, timeoutMs = 5000): Promise<T> {
        try {
            const response$ = this.client.send<T>(pattern, data).pipe(
                timeout(timeoutMs),
                catchError((err) => {
                    this.logger.error(`❌ RPC call "${pattern}" failed`, err);
                    throw err;
                }),
            );

            const response = await lastValueFrom(response$);
            this.logger.log(
                `📩 RPC call "${pattern}" successful`,
                JSON.stringify(response),
            );
            return response;
        } catch (error) {
            this.logger.error(`❌ RPC call "${pattern}" failed with error`, error);
            throw error;
        }
    }
}
