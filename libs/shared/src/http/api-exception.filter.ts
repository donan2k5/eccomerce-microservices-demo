import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger
} from '@nestjs/common';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<{
      status: (code: number) => { json: (payload: unknown) => void };
    }>();
    const request = host.switchToHttp().getRequest<{ url?: string }>();
    const isHttpException = exception instanceof HttpException;
    const statusCode = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    if (!isHttpException && exception instanceof Error) {
      this.logger.error(exception.message, exception.stack);
    }

    response.status(statusCode).json({
      statusCode,
      message: this.resolveMessage(exception),
      path: request.url ?? '/',
      timestamp: new Date().toISOString()
    });
  }

  private resolveMessage(exception: unknown): string {
    if (!(exception instanceof HttpException)) {
      return 'Internal server error';
    }

    const payload = exception.getResponse();

    if (typeof payload === 'string' && payload.trim()) {
      return payload;
    }

    if (payload && typeof payload === 'object' && 'message' in payload) {
      return this.extractMessage((payload as { message?: unknown }).message);
    }

    return exception.message || 'Request failed';
  }

  private extractMessage(value: unknown): string {
    if (typeof value === 'string' && value.trim()) {
      return value;
    }

    if (Array.isArray(value) && value[0]) {
      return this.extractMessage(value[0]);
    }

    return 'Request failed';
  }
}
