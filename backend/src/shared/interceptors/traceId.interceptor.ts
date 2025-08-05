import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import api from '@opentelemetry/api';

@Injectable()
export class TraceIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    const currentSpan = api.trace.getSpan(api.context.active());
    const traceId = currentSpan?.spanContext().traceId;
    
    // Only set header if traceId is defined
    if (traceId) {
      response.setHeader('X-Trace-Id', traceId);
    }
    
    return next.handle().pipe();
  }
}
