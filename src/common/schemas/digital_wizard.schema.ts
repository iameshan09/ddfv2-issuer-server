import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { DigitalWizardIssueMode } from '../enums/digital_wizard_issue_mode.enum';
import DigitalWizardFlow from './digital_wizard_flow.schema';
import { CUSTOM_COLLECTION_NAME_DIGITAL_WIZARD } from '../constants/custom_collection_names.constants';
import OwnershipConfiguration from './digital_wizard_ownership_configuration.schema';
import DigitalWizardDocTemplate from './digital_wizard_doc_template.schema';
import { InternalUser } from './internal-user.schema';
import DigitalWizardTemplate from './digital_wizard_template.schema';

export type DigitalWizardDocument = HydratedDocument<DigitalWizard>;

@Schema({ timestamps: true, collection: CUSTOM_COLLECTION_NAME_DIGITAL_WIZARD })
export class DigitalWizard {
  @Prop({
    required: true,
    trim: true,
  })
  title: string;

  @Prop({
    enum: DigitalWizardIssueMode,
    required: true,
  })
  issue_mode: string;

  @Prop({
    required: true,
  })
  ownership_configuration: OwnershipConfiguration;

  @Prop({ required: true })
  flow: DigitalWizardFlow;

  @Prop({ default: 0 })
  stage: number;

  @Prop({ ref: InternalUser.name })
  createdBy: Types.ObjectId;

  @Prop()
  doc_template?: DigitalWizardDocTemplate;

  @Prop()
  topicId?: string;

  @Prop()
  template?: DigitalWizardTemplate;

  createdAt: Date;
  updateAt: Date;
}

export const DigitalWizardSchema = SchemaFactory.createForClass(DigitalWizard);
