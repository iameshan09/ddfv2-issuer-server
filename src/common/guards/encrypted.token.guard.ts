import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
    ForbiddenException,
} from '@nestjs/common';
import CryptoService from '../services/crypto.service';
import { ExternalUserHelper } from '../services/helpers/external-user.helper';

const ENC_TOKEN_PARAM_PROPERTY = 'encToken';

export function EncryptedTokenGuardFactory(
    paramProperty?: string,
): any {

    @Injectable()
    class EncryptedTokenGuard implements CanActivate {
        constructor(private readonly cryptoService: CryptoService,
            private readonly helper: ExternalUserHelper) { }

        async canActivate(context: ExecutionContext): Promise<boolean> {
            const request = context.switchToHttp().getRequest();
            let token = request.params?.[ENC_TOKEN_PARAM_PROPERTY];

            if (!token && paramProperty && request.params?.[paramProperty]) {
                token = request.params[paramProperty];
            }
            if (!token) {
                throw new UnauthorizedException('Missing encrypted token');
            }

            const decrypted = this.cryptoService.decrypt(token);

            if (!decrypted) {
                throw new ForbiddenException('Invalid encrypted token');
            }
            request.decrypted = JSON.parse(decrypted);
            await this.helper.generateTokenGenericAuthHeader(request)
            return true;
        }
    }

    return EncryptedTokenGuard;
}