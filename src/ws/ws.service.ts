import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Socket } from 'socket.io';
import { JwtPayload } from 'src/common/interfaces/auth/jwt.interfaces';
import RbacUserJwtPayload from 'src/common/interfaces/rbac_user_jwt_payload.interface';
import { ExternalSigningEventTokenPayload } from 'src/common/interfaces/token-payload';
import { WinstonLoggerService } from 'src/common/services/winston-logger.service';
import { WebSocketAuthenticatedResponse } from './interfaces';
import { ExternalUserHelper } from 'src/common/services/helpers/external-user.helper';
import CryptoService from 'src/common/services/crypto.service';
import UserSrc from 'src/common/enums/user_src.enum';

@Injectable()
export class WsService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly logger: WinstonLoggerService,
    private readonly externalUserHelper: ExternalUserHelper,
    private readonly crypto: CryptoService
  ) { }

  async authorizedClient(client: Socket): Promise<WebSocketAuthenticatedResponse | null> {
    try {
      const token = client.handshake.auth?.token;
      const isExternal = client.handshake.auth?.ext;
      if (!token) {
        throw new Error('No token provided');
      }
      if (isExternal) {
        const deprycated: ExternalSigningEventTokenPayload = JSON.parse(this.crypto.decrypt(token));
        if (!deprycated) {
          return null;
        }
        const user = await this.externalUserHelper.findByExternalRefIdOrNull(deprycated.extRef);
        if (!user) {
          return null;
        }
        return { user: user._id.toString(), type: UserSrc.EXTERNAL }
      }
      const verified = this.jwtService.verify<RbacUserJwtPayload>(token);
      return { user: verified.id, type: verified.src }
    } catch (err) {
      this.logger.error('WebSocket authorization error', err);
      return null;
    }
  }
}
