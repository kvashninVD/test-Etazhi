import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UsersService } from './users/users.service';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  try {
    // Руководитель
    const manager = await usersService.create({
      firstName: 'Иван',
      lastName: 'Петров',
      patronymic: 'Сергеевич',
      login: 'manager',
      password: 'password123',
    });
    console.log('Created manager:', manager.login);

    // Подчинённый 1
    const sub1 = await usersService.create({
      firstName: 'Алексей',
      lastName: 'Смирнов',
      patronymic: 'Иванович',
      login: 'alex',
      password: 'password123',
      managerId: manager.id,
    });
    console.log('Created subordinate:', sub1.login);

    // Подчинённый 2
    const sub2 = await usersService.create({
      firstName: 'Мария',
      lastName: 'Козлова',
      patronymic: 'Александровна',
      login: 'maria',
      password: 'password123',
      managerId: manager.id,
    });
    console.log('Created subordinate:', sub2.login);

    // Подчинённый подчинённого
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
  } catch (e) {
    console.error('Seed error:', e.message);
  }

  await app.close();
}

seed();
