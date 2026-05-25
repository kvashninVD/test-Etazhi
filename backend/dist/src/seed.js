"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const users_service_1 = require("./users/users.service");
async function seed() {
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const usersService = app.get(users_service_1.UsersService);
    try {
        const manager = await usersService.create({
            firstName: 'Иван',
            lastName: 'Петров',
            patronymic: 'Сергеевич',
            login: 'manager',
            password: 'password123',
        });
        console.log('Created manager:', manager.login);
        const sub1 = await usersService.create({
            firstName: 'Алексей',
            lastName: 'Смирнов',
            patronymic: 'Иванович',
            login: 'alex',
            password: 'password123',
            managerId: manager.id,
        });
        console.log('Created subordinate:', sub1.login);
        const sub2 = await usersService.create({
            firstName: 'Мария',
            lastName: 'Козлова',
            patronymic: 'Александровна',
            login: 'maria',
            password: 'password123',
            managerId: manager.id,
        });
        console.log('Created subordinate:', sub2.login);
        const sub3 = await usersService.create({
            firstName: 'Дмитрий',
            lastName: 'Волков',
            patronymic: 'Петрович',
            login: 'dmitry',
            password: 'password123',
            managerId: sub1.id,
        });
        console.log('Created sub-subordinate:', sub3.login);
        console.log('\n--- Тестовые аккаунты ---');
        console.log('manager / password123  (руководитель)');
        console.log('alex    / password123  (подчинённый менеджера)');
        console.log('maria   / password123  (подчинённый менеджера)');
        console.log('dmitry  / password123  (подчинённый Алексея)');
    }
    catch (e) {
        console.error('Seed error:', e.message);
    }
    await app.close();
}
seed();
//# sourceMappingURL=seed.js.map