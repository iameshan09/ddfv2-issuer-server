import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { DocOwner } from './doc-owner.schema';
import DocStatus from '../enums/doc_status.enum';
import DocFlow from './doc_flow.schema';
import { InternalUser, InternalUserDocument } from './internal-user.schema';
import { HydratedDocument } from 'mongoose';
import { DigitalWizard } from './digital_wizard.schema';
import { ExternalUserDocument } from './external-user.schema';
import { EndorsementMetadata } from './doc-endorsement-metadata.schema';
import DocBackup from './doc-backup.schema';
import DocBackupStatus from '../enums/doc-backup-status.enum';

export type DocDocument = HydratedDocument<Doc>;
export type PopulatedDoc = Omit<DocDocument, ''> & {
  flow: DocDocument['flow'] & {
    steps: Array<
      DocDocument['flow']['steps'][number] & {
        user: InternalUserDocument | ExternalUserDocument;
      }
    >;
    final_reviewer?: InternalUserDocument;
  };
};

@Schema({
  timestamps: true,
})
export class Doc {
  @Prop({ required: true, ref: DigitalWizard.name })
  wizard: Types.ObjectId;

  @Prop({ required: true, type: [DocOwner] })
  owners: DocOwner[];

  @Prop({ required: true })
  flow: DocFlow;

  @Prop({ default: DocStatus.INITIATED, enum: DocStatus })
  status: DocStatus;

  @Prop({ type: DocBackup, default: { status: DocBackupStatus.INITIATED } })
  backup: DocBackup;

  @Prop({ type: EndorsementMetadata })
  endorsement_metadata?: EndorsementMetadata;

  @Prop()
  category?: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

export const DocSchema = SchemaFactory.createForClass(Doc);
