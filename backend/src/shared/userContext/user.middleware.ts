import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { UserContextService } from '@shared/userContext/user.context.service';
import { ReqUser } from '@auth/dto/login.auth.dto';

@Injectable()
export class UserMiddleware implements NestMiddleware {
  constructor(private readonly userContextService: UserContextService) {}

  use(req: Request, res: Response, next: NextFunction) {
    this.userContextService.setCurrentUser(req.user as ReqUser);
    next();
  }
}
