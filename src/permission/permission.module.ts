import { Module } from '@nestjs/common';
import { PermissionGroupService } from './services/permission-group.service';
import { PermissionController } from './permission.controller';

@Module({
  imports: [],
  controllers: [PermissionController],
  providers: [PermissionGroupService],
})
export class PermissionModule {}
