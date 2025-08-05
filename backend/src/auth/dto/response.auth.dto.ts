export class LoginSucessResponseDto {
  accessToken: string;
  refreshToken: string;
}

export class LoginFailureResponseDto {
  msg: string;
}

export class RegisterResponseDto {
  userId: string;
}
