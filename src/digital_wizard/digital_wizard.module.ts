import { Module } from '@nestjs/common';
import { DigitalWizardService } from './digital_wizard.service';
import { DigitalWizardController } from './digital_wizard.controller';

@Module({
  controllers: [DigitalWizardController],
  providers: [DigitalWizardService],
})
export class DigitalWizardModule {}
