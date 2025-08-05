import { Injectable } from '@nestjs/common';
import { ReqUser } from '@auth/dto/login.auth.dto';

@Injectable()
export class UserContextService {
  private currentUser: ReqUser;

  setCurrentUser(user: ReqUser) {
    this.currentUser = user;
  }

  getCurrentUser() {
    return this.currentUser;
  }
}
