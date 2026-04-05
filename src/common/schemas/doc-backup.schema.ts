import { Prop, Schema } from '@nestjs/mongoose';
import DocBackupStatus from '../enums/doc-backup-status.enum';

@Schema({ _id: false })
class DocBackup {
  @Prop({
    type: String,
    enum: DocBackupStatus,
    default: DocBackupStatus.INITIATED,
  })
  status: string;

  @Prop()
  fileKey?: string;
}

export default DocBackup;
