import { MailSubjectEnum, MailTemplateEnum } from "../enums/mails.enum";

export type TMailerQueueJob = {
    data: {
        to: string;
        subject: MailSubjectEnum | string;
        template: MailTemplateEnum,
        context: Record<string, any>,
    }
}

export type TMailerContext<T> = T & {
    from: string;
    year: string;
};