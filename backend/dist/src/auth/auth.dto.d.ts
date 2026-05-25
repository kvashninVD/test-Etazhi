export declare class LoginDto {
    login: string;
    password: string;
}
export declare class AuthResponseDto {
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
