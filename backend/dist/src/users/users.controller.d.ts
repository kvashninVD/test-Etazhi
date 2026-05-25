import { UsersService } from './users.service';
import { CreateUserDto, UserResponseDto } from './users.dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    create(dto: CreateUserDto): Promise<UserResponseDto>;
    findAll(): Promise<UserResponseDto[]>;
    getMe(req: any): Promise<UserResponseDto>;
    getSubordinates(req: any): Promise<UserResponseDto[]>;
    findOne(id: number): Promise<UserResponseDto>;
}
