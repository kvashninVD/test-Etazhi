export declare class CreateUserDto {
    firstName: string;
    lastName: string;
    patronymic?: string;
    login: string;
    password: string;
    managerId?: number;
}
export declare class UserResponseDto {
    id: number;
    firstName: string;
    lastName: string;
    patronymic: string;
    login: string;
    managerId: number | null;
    static fromEntity(user: any): UserResponseDto;
}
