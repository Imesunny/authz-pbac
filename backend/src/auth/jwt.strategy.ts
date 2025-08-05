import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { PassportStrategy } from '@nestjs/passport';
import { passportJwtSecret } from 'jwks-rsa';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { UserRepo } from '@user/repo/user.repo';
import { Request } from 'express';
import { UserEntity } from '@user/entity/user.entity';
import { ClsService } from 'nestjs-cls';
import { RequestContext } from '@shared/context/context.request';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configurationService: ConfigurationService,
    private userRepo: UserRepo,
    private cls: ClsService,
    protected readonly requestContext: RequestContext,
    @Inject(CACHE_MANAGER) private cacheService: Cache,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      passReqToCallback: true,
      ignoreExpiration: false,
      audience: configurationService.cognito().clientId,
      issuer: configurationService.cognito().authority,
      algorithms: ['RS256'],

      secretOrKeyProvider: passportJwtSecret({
        cache: true,
        rateLimit: true,
        jwksRequestsPerMinute: 5,
        jwksUri:
          configurationService.cognito().authority + '/.well-known/jwks.json',
      }),
    });
  }

  async validate(req: Request, payload: any): Promise<ReqUser> {
    const activeOrganisation = req.headers['active_organisation_id'];
    const userNotBelongToOrgError = new UnauthorizedException(
      `user does not belong to the given organization.`,
    );

    if (activeOrganisation) {
      const cachedUser = await this.cacheService.get<UserEntity>(
        payload.sub.toString(),
      );
      if (cachedUser) {
        const org = cachedUser.orgs.find(
          (or) => or.organisationId === activeOrganisation,
        );
        if (!org) {
          throw userNotBelongToOrgError;
        }

        this.requestContext.setOrganisationId(activeOrganisation as string);
        this.requestContext.setUserId(payload.sub);

        return {
          organisationId: activeOrganisation as string,
          phone: payload.phone_number,
          idUser: payload.sub,
          isVerifiedByAdmin: payload['custom:isVerifiedByAdmin'],
          role: org?.assingedRoles[0] as string,
        };
      }

      const user = await this.userRepo.getUser(payload.sub);

      if (!user) {
        throw new UnauthorizedException('user not found in db');
      }
      await this.cacheService.set(payload.sub.toString(), user);

      const org = user.orgs.find(
        (or) => or.organisationId === activeOrganisation,
      );

      if (!org) {
        throw userNotBelongToOrgError;
      }

      this.requestContext.setOrganisationId(activeOrganisation as string);
      this.requestContext.setUserId(payload.sub);

      return {
        organisationId: activeOrganisation as string,
        phone: payload.phone_number,
        idUser: payload.sub,
        isVerifiedByAdmin: payload['custom:isVerifiedByAdmin'],

        role: org?.assingedRoles[0] as string,
      };
    } else {
      return {
        organisationId: activeOrganisation as string,
        phone: payload.phone_number,
        idUser: payload.sub,
        isVerifiedByAdmin: payload['custom:isVerifiedByAdmin'],
        role: payload['custom:role'],
      };
    }
  }
}
