import { Catch, ExceptionFilter, ArgumentsHost } from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import customErrors from '../constants/custom-errors';
import { ExceptionType } from '../enums/exceptions/exception_type.enum';
import { WinstonLoggerService } from '../services/winston-logger.service';

@Catch()
export class HttpErrorFilter implements ExceptionFilter {
  constructor(private readonly logger: WinstonLoggerService) {}
  catch(exception: any, host: ArgumentsHost) {
    this.logger.error(exception);
    const ctx = host.switchToHttp();
    const request = ctx.getRequest();
    const response = ctx.getResponse();
    let status: number;

    if (exception) {
      status = [customErrors.invalidToken, customErrors.tokenExpired].includes(
        exception.name,
      )
        ? 401
        : typeof exception?.getStatus === 'function'
          ? exception.getStatus()
          : 502;
    } else {
      status = 502;
    }

    response.status(status).json(
      exception instanceof ThrottlerException
        ? {
            message: exception?.message,
            type: ExceptionType.TOO_MANY_REQUESTS,
          }
        : typeof exception?.getResponse === 'function'
          ? exception.getResponse()
          : {
              message: exception?.message,
              error: exception?.name,
              statusCode: status,
            },
    );
  }
}
