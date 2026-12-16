import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

const CODE_BY_STATUS: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  422: 'VALIDATION_FAILED',
  429: 'RATE_LIMITED',
};

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exception');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<{ id?: string; method: string; url: string }>();
    const res = ctx.getResponse<{
      status: (code: number) => { json: (body: unknown) => void };
    }>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let title = 'Internal Server Error';
    let detail = 'An unexpected error occurred.';
    let code = 'INTERNAL_ERROR';
    let errors: Array<{ field: string; message: string }> | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const payload = exception.getResponse();

      if (typeof payload === 'string') {
        detail = payload;
        title = exception.name;
      } else {
        const body = payload as Record<string, any>;
        const messages = body.message;

        if (Array.isArray(messages)) {
          errors = messages.map((message: string) => {
            const field = message.split(' ')[0];
            return { field, message };
          });
          detail = messages.join('; ');
        } else {
          detail = messages ?? body.error ?? detail;
        }
        title = body.error ?? exception.name;
        code = body.code ?? CODE_BY_STATUS[status] ?? 'ERROR';
      }
    }

    const requestId = req.id ?? '-';
    if (status >= 500) {
      this.logger.error(
        `${req.method} ${req.url} [${requestId}] ${detail}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
      detail = 'An unexpected error occurred.'; // 生产不暴露内部错误
    } else {
      this.logger.warn(`${req.method} ${req.url} [${requestId}] ${status} ${detail}`);
    }

    res.status(status).json({
      type: `https://api.shop.local/errors/${code}`,
      title,
      status,
      detail,
      instance: req.url,
      request_id: requestId,
      ...(errors?.length ? { errors } : {}),
    });
  }
}
