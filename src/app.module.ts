import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { mongooseModuleAsyncOptions } from './configs/mongoose.config';
import { CommonModule } from './common/common.module';
import { DigitalWizardModule } from './digital_wizard/digital_wizard.module';
import { validationSchema } from './configs/validation.schema';
import { APP_FILTER } from '@nestjs/core';
import { HttpErrorFilter } from './common/filters/http-error.filter';
import { OrganizationModule } from './organization/organization.module';
import { InternalUserModule } from './internal-user/internal-user.module';
import { PermissionModule } from './permission/permission.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { mailerAsyncOptions } from './configs/mailer.config';
import { ExternalUserModule } from './external-user/external-user.module';
import { DocModule } from './doc/doc.module';
import { BullModule } from '@nestjs/bull';
import { asyncBullConfig } from './configs/redis.config';
import { DummySignerModule } from './dummy-signer/dummy-signer.module';
import FirebaseModule from './firebase/firebase.module';
import { JwtModule } from '@nestjs/jwt';
import { jwtModuleAsyncOptions } from './configs/jwt.config';
import { PassportModule } from '@nestjs/passport';
import { passportModuleOptions } from './configs/passport.config';
import { NotificationModule } from './notification/notification.module';
import { UserSessionModule } from './user-session/user-session.module';
import { DocCategoryModule } from './doc-category/doc-category.module';
import { WsModule } from './ws/ws.module';
import { EventsModule } from './events/events.module';
import { VaultItemModule } from './vault-item/vault-item.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema,
    }),
    MongooseModule.forRootAsync(mongooseModuleAsyncOptions),
    MailerModule.forRootAsync(mailerAsyncOptions),
    BullModule.forRootAsync(asyncBullConfig),
    JwtModule.registerAsync(jwtModuleAsyncOptions),
    PassportModule.register(passportModuleOptions),
    CommonModule,
    DigitalWizardModule,
    PermissionModule,
    OrganizationModule,
    InternalUserModule,
    ExternalUserModule,
    DocModule,
    DummySignerModule,
    FirebaseModule,
    NotificationModule,
    UserSessionModule,
    DocCategoryModule,
    WsModule,
    EventsModule,
    VaultItemModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: HttpErrorFilter,
    },
  ],
  exports: [],
})
export class AppModule { }