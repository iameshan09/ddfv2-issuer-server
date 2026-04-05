import { Controller } from "@nestjs/common";
import { EventPattern, MessagePattern, Payload } from "@nestjs/microservices";
import { WinstonLoggerService } from "src/common/services/winston-logger.service";
import { ExternalUserEvents } from "./enum/events";
import { IExternalUserAttachmentMessage, IExternalUserEmailVerifiedEvent, IExternalUserKYCUpdateEvent, IExternalUserSignatureUpdateEvent } from "./interfaces/events.interface";
import { ExternalUserService } from "./external-user.service";
import { ExternalUserMsgPattern } from "./enum/messages";
import { UpdateExternalUserSignatureEventDto } from "./dtos/update.dtos";

@Controller()
export class ExternalUserSubscriber {
    constructor(
        private readonly externalUserService: ExternalUserService,
        private readonly logger: WinstonLoggerService
    ) {
        this.logger.setContext(ExternalUserSubscriber.name);
    }

    @EventPattern(ExternalUserEvents.EXTERNAL_USER_EMAIL_VERIFIED)
    async handleExternalUserEmailVerifiedEvent(@Payload() data: IExternalUserEmailVerifiedEvent) {
        try {
            await this.externalUserService.updateEmailVerifiedStatus(data.externalUserEmail);
            this.logger.log(`Processed event: ${ExternalUserEvents.EXTERNAL_USER_EMAIL_VERIFIED}`);
        } catch (error) {
            this.logger.error(
                `Error handling event ${ExternalUserEvents.EXTERNAL_USER_EMAIL_VERIFIED}`,
                error
            );
        }
    }

    @EventPattern(ExternalUserEvents.EXTERNAL_USER_ATTACHMENT)
    async handleExternalUserAttachment(@Payload() data: IExternalUserAttachmentMessage) {
        try {
            await this.externalUserService.updateExternalUserAttachment(data);
            this.logger.log(`Processed event: ${ExternalUserEvents.EXTERNAL_USER_ATTACHMENT}`);
            return { success: true };
        } catch (error) {
            this.logger.error(
                `Error handling event ${ExternalUserEvents.EXTERNAL_USER_ATTACHMENT}`,
                error
            );
        }
    }

    @EventPattern(ExternalUserEvents.EXTERNAL_USER_SIGNATURE_UPDATE)
    async handleExternalUserSignatureUpdate(@Payload() data: IExternalUserSignatureUpdateEvent) {
        try {
            await this.externalUserService.updateExternalUserSignature(data);
            this.logger.log(`Processed event: ${ExternalUserEvents.EXTERNAL_USER_SIGNATURE_UPDATE}`);
        } catch (error) {
            this.logger.error(
                `Error handling event ${ExternalUserEvents.EXTERNAL_USER_SIGNATURE_UPDATE}`,
                error
            );
        }
    }

    @EventPattern(ExternalUserEvents.EXTERNAL_USER_KYC_UPDATE)
    async handleExternalUserKycUpdate(@Payload() data: IExternalUserKYCUpdateEvent) {
        try {
            await this.externalUserService.updateKycStatus(data);
            this.logger.log(`Processed event: ${ExternalUserEvents.EXTERNAL_USER_KYC_UPDATE}`);
        } catch (error) {
            this.logger.error(
                `Error handling event ${ExternalUserEvents.EXTERNAL_USER_KYC_UPDATE}`,
                error
            );
        }
    }
}
