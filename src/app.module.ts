import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { EventModule } from './events/event.module';
import { Task } from './tasks/task.entity';
import { TasksModule } from './tasks/tasks.module';
import { User } from './users/user.entity';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      useFactory: (config: ConfigService) => {
        const databaseUrl = config.get<string>('DATABASE_URL');
        if (databaseUrl) {
          return {
            type: 'postgres',
            url: databaseUrl,
            // Railway usually requires SSL; disable CA validation for managed certs.
            ssl: { rejectUnauthorized: false },
            entities: [User, Task],
            synchronize: true
          };
        }

        const portString = config.get<string>('POSTGRES_PORT', '5432');
        const port = Number.parseInt(portString, 10);
        if (Number.isNaN(port)) {
          throw new Error('POSTGRES_PORT must be a valid number.');
        }

        const host = config.get<string>('POSTGRES_HOST', 'localhost');
        const username = config.get<string>('POSTGRES_USER', 'zainhussain');
        const password = config.get<string>('POSTGRES_PASSWORD', '');
        const database = config.get<string>('POSTGRES_DB', 'kanban');

        return {
          type: 'postgres',
          host,
          port,
          username,
          password,
          database,
          entities: [User, Task],
          synchronize: true
        };
      },
      inject: [ConfigService]
    }),
    MongooseModule.forRootAsync({
      useFactory: (config: ConfigService) => {
        const mongoUri = config.get<string>('MONGO_URI');

        if (!mongoUri) {
          throw new Error('MONGO_URI is required to establish a MongoDB connection.');
        }

        return {
          uri: mongoUri
        };
      },
      inject: [ConfigService]
    }),
    UsersModule,
    AuthModule,
    TasksModule,
    EventModule
  ]
})
export class AppModule {}

