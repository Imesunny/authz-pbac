import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { ApiKeyAuthGuard } from './api-key-auth.guard';

@Injectable()
export class CombinedAuthGuard extends AuthGuard(['jwt', 'api-key']) {
  constructor(
    private reflector: Reflector,
    private apiKeyAuthGuard: ApiKeyAuthGuard,
  ) {
    super();
  }

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const apiKey = request.headers['x-api-key'];
    // If API-KEY header is present, use api-key strategy only
    if (apiKey) {
      return this.apiKeyAuthGuard.canActivate(context);
    }

    // If Bearer token is present, use JWT strategy only

    return new (AuthGuard('jwt'))().canActivate(context);

    // If neither is present, throw unauthorized
  }
}
