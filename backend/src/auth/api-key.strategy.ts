import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy as CustomStrategy } from 'passport-custom'; // Changed import
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { Request } from 'express';
import { RequestContext } from '@shared/context/context.request';

@Injectable()
export class ApiKeyStrategy extends PassportStrategy(
  CustomStrategy,
  'api-key',
) {
  // Changed base strategy
  private readonly logger = new Logger(ApiKeyStrategy.name);

  constructor(
    private configService: ConfigurationService,
    protected readonly requestContext: RequestContext,
  ) {
    super(); // passport-custom's constructor doesn't take an options object here.
    // The validate method will receive the request object.
  }

  async validate(req: Request): Promise<any> {
    // This signature is compatible with passport-custom
    const apiKeyFromHeader = req.headers['x-api-key'] as string;
    const activeOrganisation = req.headers['active_organisation_id'];

    // It's good practice to set context early if possible, or after validation.
    // Depending on your application's needs, you might set these after successful validation.
    this.requestContext.setOrganisationId(activeOrganisation as string);
    // Assuming userId for API key is a generic one from config or derived.
    // Ensure this.configService.userId() is appropriate for API key context.
    this.requestContext.setUserId(this.configService.userId());

    if (!apiKeyFromHeader) {
      this.logger.warn('ApiKeyStrategy invoked without an api-key header.');
      // This case should ideally be handled by the guard logic that decides to call this strategy,
      // but an extra check here is fine.
      throw new UnauthorizedException('API key is missing.');
    }

    const expectedApiKey = this.configService.apiKey();

    if (!expectedApiKey) {
      this.logger.error(
        'Server configuration error: The valid API key is not configured.',
      );
      throw new UnauthorizedException('API key validation misconfigured.');
    }

    if (apiKeyFromHeader === expectedApiKey) {
      this.logger.log(
        `API key validated successfully for: ${req.method} ${req.path}`,
      );
      // The object returned here becomes req.user
      return {
        idUser: 'api-key-user', // Changed from 'id' to 'idUser' to match ReqUser interface
        authenticatedBy: 'api-key',
        organisationId: activeOrganisation as string,
        phone: 'api-key-user', // Required by ReqUser interface
        isVerifiedByAdmin: true, // Required by ReqUser interface
        role: 'ADMIN', // Required by ReqUser interface
      };
    } else {
      this.logger.warn(
        `Invalid API key received. Provided key starts with: "${apiKeyFromHeader.substring(
          0,
          5,
        )}..."`,
      );
      throw new UnauthorizedException('Invalid API key.');
    }
  }
}
