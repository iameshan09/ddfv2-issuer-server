import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailerAsyncOptions } from 'src/common/interfaces/mailer-async-options.inerface';

const DefaultTemplates = process.cwd() + '/src/templates/views';
const DefaultPartials = process.cwd() + '/src/templates/partials';

export const mailerAsyncOptions: MailerAsyncOptions = {
  imports: [ConfigModule],
  useFactory: async (config: ConfigService) => {
    const smtpHost = config.get('SYSTEM_SMTP_HOST');
    const smtpPort = config.get('SYSTEM_SMTP_PORT');
    const senderEmail = config.get('SYSTEM_SENDER_EMAIL');
    const smtpPass = config.get('SYSTEM_SMTP_PASS');

    return {
      transport: {
        host: smtpHost,
        port: smtpPort,
        secure: true,
        auth: {
          user: senderEmail,
          pass: smtpPass,
        },
      },
      defaults: {
        from: senderEmail,
      },
      template: {
        dir: DefaultTemplates,
        adapter: new HandlebarsAdapter(undefined, {
          inlineCssEnabled: true,
          inlineCssOptions: {},
        }),
        options: {
          strict: true,
        },
      },
      options: {
        partials: {
          dir: DefaultPartials,
          options: {
            strict: true,
          },
        },
      },
    };
  },
  inject: [ConfigService],
};
