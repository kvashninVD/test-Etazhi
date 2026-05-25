import { IsString, IsOptional, IsNumber, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsString()
  @IsOptional()
  patronymic?: string;

  @IsString()
  login: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsNumber()
  @IsOptional()
  managerId?: number;
}

export class UserResponseDto {
  id: number;
  firstName: string;
  lastName: string;
  patronymic: string;
  login: string;
  managerId: number | null;

  static fromEntity(user: any): UserResponseDto {
    const dto = new UserResponseDto();
    dto.id = user.id;
    dto.firstName = user.firstName;
    dto.lastName = user.lastName;
    dto.patronymic = user.patronymic;
    dto.login = user.login;
    dto.managerId = user.managerId;
    return dto;
  }
}
