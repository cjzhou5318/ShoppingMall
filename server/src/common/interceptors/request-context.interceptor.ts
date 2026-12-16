import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { randomUUID } from 'crypto';

type HttpRequest = {
  id?: string;
  method: string;
  url: string;
  headers: Record<string, any>;
};

@Injectable()
export class RequestContextInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const http = context.switchToHttp();
    const req = http.getRequest<HttpRequest>();
    const res = http.getResponse<{ setHeader: (key: string, value: string) => void }>();

    req.id = (req.headers['x-request-id'] as string) || randomUUID();
    res.setHeader('X-Request-Id', req.id);

    const startedAt = Date.now();
    return next.handle().pipe(
      tap({
        next: () =>
          this.logger.log(
            `${req.method} ${req.url} ${Date.now() - startedAt}ms [${req.id}]`,
          ),
        error: (err: Error) =>
          this.logger.error(
            `${req.method} ${req.url} ${Date.now() - startedAt}ms [${req.id}] ${err.message}`,
          ),
      }),
    );
  }
}
