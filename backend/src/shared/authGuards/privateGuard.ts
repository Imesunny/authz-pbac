import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';
import { Reflector } from '@nestjs/core';
import { BadRequestHTTPException } from '@error/error';

@Injectable()
export class CustomAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const allowUnauthorizedRequest = this.reflector.get<boolean>(
      'allowUnauthorizedRequest',
      context.getHandler(),
    );
    const allowWithoutOrganisationIdHeaderRequest = this.reflector.get<boolean>(
      'allowWithoutOrganisationIdHeaderRequest',
      context.getHandler(),
    );
    if (!allowWithoutOrganisationIdHeaderRequest) {
      if (!request.headers['active_organisation_id']) {
        throw BadRequestHTTPException('ACTIVE_ORGANISATION_ID header missing!');
        //return false;
      }
    }
    //  console.log('allowWithoutOrganisationIdHeaderRequest', allowWithoutOrganisationIdHeaderRequest, request.headers['active_organisation_id']);

    if (allowUnauthorizedRequest) {
      return true;
    }

    return super.canActivate(context);
  }
}
