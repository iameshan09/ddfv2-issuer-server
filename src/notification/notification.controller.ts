import { Body, Controller, Get, Param, Patch, Query, Req, UseGuards } from '@nestjs/common';
import RbacUserAuthRequest from 'src/common/interfaces/rbac-user-auth-request.interface';
import NotificationService from 'src/common/services/notification.service';
import GetNotificationsDto from './dtos/get.dto';
import PermissionGuard from 'src/permission/guards/permission.guard';
import { RequiredPermissions } from 'src/permission/permission.decorator';
import ReadNotificationsDto from './dtos/read.dto';

@Controller('notification')
export class NotificationController {
    constructor(private readonly notificationService: NotificationService) { }


    @UseGuards(PermissionGuard)
    @Get()
    async getNotifications(
        @Req() req: RbacUserAuthRequest,
        @Query() query: GetNotificationsDto
    ) {
        return this.notificationService.getNotifications(req, Number(query.skip), Number(query.limit))
    }

    @UseGuards(PermissionGuard)
    @Patch('read')
    async readNotifications(
        @Req() req: RbacUserAuthRequest,
        @Body() body: ReadNotificationsDto
    ) {
        return this.notificationService.readNotifications(req.user._id, body.ids);
    }

    @Get(':fcm')
    async testFirebaseNotification(@Param() param: { fcm: string }) {
        return await this.notificationService.send({
            title: 'Testing',
            body: 'This is Testing Message From System',
            token: param.fcm
        })
    }
}
