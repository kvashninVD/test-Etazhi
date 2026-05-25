import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/user.entity';
import { Task } from '../tasks/task.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqljs',
      database: new Uint8Array(0),
      location: process.env.DB_PATH === ':memory:' ? undefined : (process.env.DB_PATH || 'todo.db'),
      autoSave: process.env.DB_PATH !== ':memory:',
      entities: [User, Task],
      synchronize: true, // In production use migrations
    }),
  ],
})
export class DatabaseModule {}
