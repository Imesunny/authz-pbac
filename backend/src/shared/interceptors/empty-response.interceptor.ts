import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  HttpStatus,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class EmptyResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();

    if (request.method === 'GET') {
      return next.handle().pipe(
        tap((data) => {
          if (Array.isArray(data) && data.length === 0) {
            const response = context.switchToHttp().getResponse();
            response.status(HttpStatus.NO_CONTENT);
          }
        }),
      );
    }

    return next.handle();
  }
}
