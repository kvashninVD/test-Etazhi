import { IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsString()
  login: string;

  @IsString()
  @MinLength(1)
  password: string;
}

export class AuthResponseDto {
  accessToken: string;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    patronymic: string;
    login: string;
    managerId: number | null;
  };
}
